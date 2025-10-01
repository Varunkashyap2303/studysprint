require("dotenv").config();

// src/scripts/pdf_smoke.cjs
const { S3Client, GetObjectCommand } = require("@aws-sdk/client-s3");
const pdfParse = require("pdf-parse");

const REGION = process.env.AWS_REGION || process.env.AWS_S3_REGION;
const BUCKET = process.env.S3_BUCKET || process.env.S3_BUCKET_NAME;
const KEY = process.env.TEST_S3_KEY; // set this env to your PDF s3 key

async function run() {
  if (!REGION) {
    console.log(REGION)
    console.error("Set region");
    process.exit(1);
  }

  if (!BUCKET) {
    console.error("Set buckey");
    process.exit(1);
  }

  if (!KEY) {
    console.error("Set key");
    process.exit(1);
  }

  const s3 = new S3Client({ region: REGION });
  const res = await s3.send(new GetObjectCommand({ Bucket: BUCKET, Key: KEY }));
  const chunks = [];
  for await (const c of res.Body) chunks.push(c);
  const bytes = Buffer.concat(chunks);

  console.log("Bytes:", bytes.length, "Header:", bytes.slice(0, 8).toString("ascii"));

  const out = await pdfParse(bytes);
  const text = (out.text || "").trim();
  console.log("pdf-parse length:", text.length);
  console.log("preview:", text.slice(0, 500));
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
