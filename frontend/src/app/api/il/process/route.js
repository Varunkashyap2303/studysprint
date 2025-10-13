export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { getPdfTextFromS3 } from "@/lib/InteractiveLearning/textExtract";
import { prepareStudyBriefForLLM } from "@/lib/InteractiveLearning/brief";
import { runAgentGraph } from "@/lib/InteractiveLearning/langgraph.js";
import { AgenticOutputSchema } from "@/lib/InteractiveLearning/schema.js";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

const REGION = process.env.AWS_REGION || process.env.AWS_S3_REGION;
const BUCKET = process.env.S3_BUCKET_IL;

const s3 = new S3Client({ region: REGION });

export async function POST(req) {
  try {
    const body = await req.json().catch(() => ({}));
    const { key, useRAG = true, persist = true, docId } = body || {};
    if (!key)
      return NextResponse.json(
        { error: "Missing `key` (S3 object key)" },
        { status: 400 }
      );

    // 1) Extract full text
    const fullText = await getPdfTextFromS3(key);

    // 2) Summarize for generation (tiny + robust)
    const brief = await prepareStudyBriefForLLM(fullText);

    // 3) Run agent with the BRIEF, but RAG-index using fullText under docId/key
    const result = await runAgentGraph({
      pdfText: brief, // small! → avoids memory spikes
      useRAG, // retrieval augments from full text
      docId: docId || key, // doc id for the RAG index
    });

    const safe = AgenticOutputSchema.parse(result);

    if (persist) {
      const outKey = `processed/${Date.now()}-${key
        .split("/")
        .pop()
        .replace(/\.(pdf|docx|txt)$/i, "")}.json`;

      await s3.send(
        new PutObjectCommand({
          Bucket: BUCKET,
          Key: outKey,
          Body: Buffer.from(JSON.stringify(safe, null, 2)),
          ContentType: "application/json",
        })
      );

      return NextResponse.json({
        ...safe,
        saved_to: `s3://${BUCKET}/${outKey}`,
      });
    }

    return NextResponse.json(safe);
  } catch (err) {
    console.error("❌ /api/il/process failed:", err);
    return NextResponse.json(
      { error: err?.message || String(err) },
      { status: 500 }
    );
  }
}
