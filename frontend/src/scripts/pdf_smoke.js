// scripts/pdf_smoke.js
import { S3Client, GetObjectCommand } from "@aws-sdk/client-s3";
import pdfParse from "pdf-parse";

const REGION = process.env.AWS_REGION || process.env.AWS_S3_REGION;
const BUCKET = process.env.S3_BUCKET || process.env.S3_BUCKET_NAME;
const KEY = process.env.TEST_S3_KEY; // set this

async function run() {
  const s3 = new S3Client({ region: REGION });
  const res = await s3.send(new GetObjectCommand({ Bucket: BUCKET, Key: KEY }));
  const bytes = Buffer.from(await res.Body.transformToByteArray());
  console.log("Bytes:", bytes.length, "Header:", bytes.slice(0, 8).toString("ascii"));

  const { text } = await pdfParse(bytes);
  console.log("pdf-parse length:", (text || "").trim().length);
  console.log("preview:", (text || "").slice(0, 500));
}
run().catch(e => { console.error(e); process.exit(1); });
