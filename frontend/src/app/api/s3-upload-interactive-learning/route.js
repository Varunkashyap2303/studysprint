export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { randomUUID } from "crypto";

function getEnv() {
  const REGION =
    process.env.AWS_S3_REGION ||
    process.env.AWS_REGION;

  const BUCKET =
    process.env.S3_BUCKET_NAME_INTERACTIVE_LEARNING ||
    process.env.S3_BUCKET;

  const ACCESS_KEY_ID =
    process.env.AWS_S3_ACCESS_KEY_ID ||
    process.env.AWS_ACCESS_KEY_ID;

  const SECRET_ACCESS_KEY =
    process.env.AWS_S3_SECRET_ACCESS_KEY ||
    process.env.AWS_SECRET_ACCESS_KEY;

  const MAX_BYTES = Number(process.env.MAX_UPLOAD_MB || 25) * 1024 * 1024;

  return { REGION, BUCKET, ACCESS_KEY_ID, SECRET_ACCESS_KEY, MAX_BYTES };
}

function makeS3({ REGION, ACCESS_KEY_ID, SECRET_ACCESS_KEY }) {
  return new S3Client({
    region: REGION,
    credentials: {
      accessKeyId: ACCESS_KEY_ID,
      secretAccessKey: SECRET_ACCESS_KEY,
    },
  });
}

export async function POST(req) {
  try {
    const env = getEnv();

    if (!env.REGION || !env.BUCKET) {
      return NextResponse.json(
        {
          error:
            "Missing AWS region or bucket. Set AWS_S3_REGION/AWS_REGION and S3_BUCKET_NAME/S3_BUCKET in .env.local",
        },
        { status: 500 }
      );
    }
    if (!env.ACCESS_KEY_ID || !env.SECRET_ACCESS_KEY) {
      return NextResponse.json(
        {
          error:
            "Missing AWS credentials. Set AWS_S3_ACCESS_KEY_ID/AWS_ACCESS_KEY_ID and AWS_S3_SECRET_ACCESS_KEY/AWS_SECRET_ACCESS_KEY",
        },
        { status: 500 }
      );
    }

    const s3 = makeS3(env);

    const { fileName, fileType, fileSize, userId = "anon" } = await req.json();
    if (!fileName || !fileType) {
      return NextResponse.json(
        { error: "fileName & fileType required" },
        { status: 400 }
      );
    }
    if (fileSize && fileSize > env.MAX_BYTES) {
      return NextResponse.json(
        {
          error: `File too large (max ${Math.round(
            env.MAX_BYTES / 1024 / 1024
          )}MB)`,
        },
        { status: 413 }
      );
    }

    const safeName = String(fileName).replace(/[^\w.-]/g, "_");
    const date = new Date().toISOString().slice(0, 10);
    const key = `task-breakdown-file-uploads/${userId}/${date}/${randomUUID()}-${safeName}`;

    const command = new PutObjectCommand({
      Bucket: env.BUCKET,
      Key: key,
      ContentType: fileType, // client must send the same header on PUT
    });

    const expiresIn = 300; // seconds
    const url = await getSignedUrl(s3, command, { expiresIn });

    return NextResponse.json({
      method: "PUT",
      url,
      key,
      headers: { "Content-Type": fileType },
      expiresIn,
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: e.message || "Failed to sign URL" },
      { status: 500 }
    );
  }
}
