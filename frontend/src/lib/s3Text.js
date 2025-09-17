import { S3Client, GetObjectCommand } from "@aws-sdk/client-s3";
import pdfParse from "pdf-parse";
import mammoth from "mammoth";

const s3 = new S3Client({ region: process.env.AWS_REGION });

export async function getAssignmentTextFromS3(key) {
  const res = await s3.send(new GetObjectCommand({
    Bucket: process.env.S3_BUCKET,
    Key: key
  }));
  const bytes = await res.Body.transformToByteArray();
  const lower = key.toLowerCase();

  if (lower.endsWith(".pdf")) {
    const pdfParse = (await import("pdf-parse")).default;
    const parsed = await pdfParse(Buffer.from(bytes));
    return parsed.text;
  } else if (lower.endsWith(".docx")) {
    const mammoth = await import("mammoth");
    const { value } = await mammoth.extractRawText({ buffer: Buffer.from(bytes) });
    return value;
  } else if (lower.endsWith(".txt") || lower.endsWith(".md")) {
    return Buffer.from(bytes).toString("utf8");
  }
  // fallback: treat as text
  return Buffer.from(bytes).toString("utf8");
}
