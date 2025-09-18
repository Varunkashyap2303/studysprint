import { S3Client, GetObjectCommand } from "@aws-sdk/client-s3";

const REGION = process.env.AWS_REGION || process.env.AWS_S3_REGION;
const BUCKET = process.env.S3_BUCKET || process.env.S3_BUCKET_NAME;

const s3 = new S3Client({ region: REGION });

export async function getAssignmentTextFromS3(key) {
  if (!REGION || !BUCKET) {
    throw new Error(
      "Missing AWS region or bucket (AWS_REGION/AWS_S3_REGION, S3_BUCKET/S3_BUCKET_NAME)."
    );
  }

  const res = await s3.send(new GetObjectCommand({ Bucket: BUCKET, Key: key }));
  const bytes = await res.Body.transformToByteArray();
  const lower = key.toLowerCase();

  if (lower.endsWith(".pdf")) {
    // Try text-based PDF parse first (lazy import)
    try {
      const pdfParse = (await import("pdf-parse")).default;
      const parsed = await pdfParse(Buffer.from(bytes));
      const text = (parsed.text || "").trim();
      if (text.length >= 30) return text;
    } catch (_) {
      // ignore and fall through
    }
    // Fallback: best-effort utf8 (works for some text-only PDFs)
    return Buffer.from(bytes).toString("utf8");
  }

  if (lower.endsWith(".docx")) {
    const mammoth = await import("mammoth"); // lazy import
    const { value } = await mammoth.extractRawText({
      buffer: Buffer.from(bytes),
    });
    return value;
  }

  // txt/md/other → try utf8
  return Buffer.from(bytes).toString("utf8");
}
