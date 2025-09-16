export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { randomUUID } from "crypto";

const REGION = process.env.AWS_S3_REGION;
const BUCKET = process.env.S3_BUCKET_NAME;
const MAX_BYTES = Number(process.env.MAX_UPLOAD_MB || 25) * 1024 * 1024;

if (!REGION || !BUCKET) {
  throw new Error("Missing AWS_S3_REGION or S3_BUCKET_NAME");
}

const s3 = new S3Client({
  region: REGION,
  credentials: {
    accessKeyId: process.env.AWS_S3_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_S3_SECRET_ACCESS_KEY,
  },
});

export async function POST(req) {
  try {
    const { fileName, fileType, fileSize, userId = "anon" } = await req.json();

    if (!fileName || !fileType) {
      return NextResponse.json(
        { error: "fileName & fileType required" },
        { status: 400 }
      );
    }
    if (fileSize && fileSize > MAX_BYTES) {
      return NextResponse.json({ error: "File too large" }, { status: 413 });
    }

    // TODO: current folder structure: uploads/{userId}/{yyyy-mm-dd}/{uuid}-{safeName}, need to be changed?
    const safeName = String(fileName).replace(/[^\w.-]/g, "_");
    const date = new Date().toISOString().slice(0, 10);
    const key = `task-breakdown-file-uploads/${userId}/${date}/${randomUUID()}-${safeName}`;

    const command = new PutObjectCommand({
      Bucket: BUCKET,
      Key: key,
      ContentType: fileType,
    });

    const url = await getSignedUrl(s3, command, { expiresIn: 60 }); // 秒
    return NextResponse.json({ url, key, expiresIn: 60 });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to sign URL" }, { status: 500 });
  }
}
