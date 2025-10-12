import { NextResponse } from "next/server";
export const runtime = "nodejs";
export async function POST(req) {
  const { rawText } = await req.json().catch(() => ({}));
  const len = typeof rawText === "string" ? rawText.trim().length : 0;
  return NextResponse.json({ receivedLength: len, preview: (rawText || "").slice(0, 60) });
}
