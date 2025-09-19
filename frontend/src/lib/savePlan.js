// src/lib/savePlan.js
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
const s3 = new S3Client({ region: process.env.AWS_S3_REGION });
const BUCKET = process.env.S3_BUCKET;

export async function savePlanToS3({ plan, s3Key, userId = "anon" }) {
  const planKey = `task-plans/${userId}/${new Date().toISOString().slice(0,10)}/${encodeURIComponent(s3Key)}.json`;
  await s3.send(new PutObjectCommand({
    Bucket: BUCKET,
    Key: planKey,
    ContentType: "application/json",
    Body: JSON.stringify(plan),
  }));
  return planKey;
}
