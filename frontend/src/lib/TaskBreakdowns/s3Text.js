import "server-only";
import { S3Client, GetObjectCommand } from "@aws-sdk/client-s3";
import zlib from "node:zlib";
import { createRequire } from "node:module";

const REGION = process.env.AWS_REGION || process.env.AWS_S3_REGION;
const BUCKET = process.env.S3_BUCKET || process.env.S3_BUCKET_NAME;

const s3 = new S3Client({ region: REGION });
// debug log
console.log("[s3Text] process.versions", process.versions);
console.log("[s3Text] NODE_ENV", process.env.NODE_ENV);

// ----- load pdf-parse safely (no deep path) -----
const requireCJS = createRequire(import.meta.url);
let pdfParse;
try {
  // Prefer ESM default if available
  pdfParse = (await import("pdf-parse")).default;
  console.log("[s3Text] loaded pdf-parse via import");
} catch (e1) {
  console.error("[s3Text] import failed:", e1?.message);
  try {
    pdfParse = requireCJS("pdf-parse");
    console.log("[s3Text] loaded pdf-parse via require");
  } catch (e2) {
    console.error("[s3Text] require failed:", e2?.message);
    try {
      console.error("[s3Text] resolve:", requireCJS.resolve("pdf-parse"));
    } catch {}
    throw new Error("can not find pdf-parse");
  }
}

// ---------- helpers ----------
function cleanText(s) {
  return (s || "")
    .replace(/\r/g, "\n")
    .replace(/\f/g, "\n")
    .replace(/[^\S\n]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, "")
    .trim();
}

async function getS3Bytes(key) {
  const res = await s3.send(new GetObjectCommand({ Bucket: BUCKET, Key: key }));
  const bytes = Buffer.from(await res.Body.transformToByteArray());
  if (res.ContentEncoding === "gzip") return zlib.gunzipSync(bytes);
  return bytes;
}

export async function getAssignmentTextFromS3(key) {
  if (!REGION || !BUCKET) {
    throw new Error(
      "Missing AWS region/bucket envs (AWS_REGION/AWS_S3_REGION, S3_BUCKET/S3_BUCKET_NAME)."
    );
  }

  const lower = (key || "").toLowerCase();
  const bytes = await getS3Bytes(key);

  if (lower.endsWith(".docx")) {
    const mammoth = await import("mammoth");
    const { value } = await mammoth.extractRawText({ buffer: bytes });
    return cleanText(value || "");
  }

  if (!lower.endsWith(".pdf")) {
    return cleanText(bytes.toString("utf8"));
  }

  const header = bytes.subarray(0, 8).toString("ascii");
  if (!header.startsWith("%PDF-"))
    throw new Error("File does not look like a PDF (bad header).");

  const { text } = await pdfParse(bytes);
  const out = cleanText(text || "");
  if (!out || out.length < 10)
    throw new Error("pdf-parse returned empty/too-short text for this PDF.");
  return out;
}
