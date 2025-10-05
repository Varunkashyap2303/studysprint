// export const runtime = "nodejs";

// import { NextResponse } from "next/server";
// import {
//   plannerPrompt,
//   llmJSON,
//   SYSTEM_TEXT,
//   constraintsText,
// } from "@/lib//TaskBreakdowns";
// import { buildEvidence } from "@/lib/TaskBreakdowns/evidence.js";
// import { topicSignature } from "@/lib/TaskBreakdowns/textsig.js";
// import { prepareBriefForLLM } from "@/lib/TaskBreakdowns/brief.js";
// import { getAssignmentTextFromS3 } from "@/lib/TaskBreakdowns/s3Text.js";
// import { callJsonChain, safeTrunc } from "@/lib/TaskBreakdowns/debugLLM";

// export async function POST(req) {
//   try {
//     const { s3Key, rawText, deadlineISO, courseContext, hoursAvailablePerDay } =
//       await req.json();
//     const full = rawText ?? (s3Key ? await getAssignmentTextFromS3(s3Key) : "");
//     if (!full)
//       return NextResponse.json({ error: "No brief text" }, { status: 400 });

//     const brief = await prepareBriefForLLM(full);
//     const constraints = constraintsText(
//       deadlineISO,
//       courseContext,
//       hoursAvailablePerDay
//     );
//     const evidence = buildEvidence(brief, { max: 24 });
//     const evidenceBlock = evidence.map((e) => `${e.id}: ${e.text}`).join("\n");
//     const topic = topicSignature(brief, { max: 8 }).slice(0, 6).join(", ");

//     const chain = plannerPrompt.pipe(llmJSON);
//     const { raw, json } = await callJsonChain(chain, {
//       system: SYSTEM_TEXT,
//       brief,
//       constraints,
//       evidence: evidenceBlock,
//       topic,
//     });

//     return NextResponse.json({
//       ok: !!json,
//       brief_preview: safeTrunc(brief),
//       evidence_sample: evidence.slice(0, 5),
//       topic,
//       raw_preview: safeTrunc(raw),
//       plan_preview: json ? json : null,
//     });
//   } catch (e) {
//     console.error("[debug/plan]", e);
//     return NextResponse.json(
//       { error: String(e.message || e) },
//       { status: 500 }
//     );
//   }
// }
