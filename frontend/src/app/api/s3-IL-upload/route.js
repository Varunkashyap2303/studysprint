// app/api/s3-IL-upload/route.js
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const REGION = process.env.AWS_REGION;
const BUCKET = process.env.S3_BUCKET_IL; // 確認這個名字就叫 S3_BUCKET

const s3 = new S3Client({
  region: REGION,
  credentials:
    process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY
      ? {
          accessKeyId: process.env.AWS_ACCESS_KEY_ID,
          secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
        }
      : undefined,
});

export async function POST(req) {
  try {
    let body = null;
    try {
      body = await req.json();
    } catch (e) {
      console.error("❌ JSON parse fail:", e);
      return Response.json({ error: "Invalid JSON body" }, { status: 400 });
    }

    const { filename, contentType } = body || {};
    // 把實際收到的值回傳給你看
    if (!filename || !contentType) {
      return Response.json(
        {
          error: "filename & contentType required",
          received: { filename, contentType },
        },
        { status: 400 }
      );
    }

    if (!REGION || !BUCKET) {
      return Response.json(
        {
          error: "Missing server env AWS_REGION or S3_BUCKET",
          REGION,
          BUCKET,
        },
        { status: 500 }
      );
    }

    const safeName = String(filename).replace(/[^a-zA-Z0-9.\-_]/g, "_");
    const key = `uploads/${Date.now()}-${safeName}`;

    const command = new PutObjectCommand({
      Bucket: BUCKET,
      Key: key,
      ContentType: contentType,
    });

    const url = await getSignedUrl(s3, command, { expiresIn: 60 });
    return Response.json({ url, key });
  } catch (err) {
    console.error("❌ presign error:", err);
    return Response.json({ error: String(err) }, { status: 500 });
  }
}
