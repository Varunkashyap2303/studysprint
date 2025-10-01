export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { runOnce } from "@/lib/TaskBreakdowns/agents.js";
import { savePlanToS3 } from "@/lib/TaskBreakdowns/savePlan.js";

export async function POST(req) {
  try {
    const body = await req.json();
    const { s3Key, rawText, deadlineISO, courseContext, hoursAvailablePerDay } = body || {};

    if (!s3Key && !rawText) {
      return NextResponse.json({ error: "Provide s3Key or rawText" }, { status: 400 });
    }

    // Use rawText if present; otherwise LAZY-load the S3/PDF extractor
    let briefText = rawText ?? null;
    if (!briefText && s3Key) {
      const { getAssignmentTextFromS3 } = await import("@/lib/TaskBreakdowns/s3Text.js");
      briefText = await getAssignmentTextFromS3(s3Key);
    }

    if (!briefText || briefText.trim().length < 30) {
      return NextResponse.json({ error: "Assignment text appears empty or too short" }, { status: 422 });
    }

    // ⬇️ TEMP: log what the model will actually see (first 400 chars)
    console.log("[decompose] brief.len=", briefText?.length, "peek=", (briefText || "").slice(0, 400));


    const plan = await runOnce({
      briefText,
      deadlineISO,
      courseContext,
      hoursAvailablePerDay
    });

    const planKey = await savePlanToS3({ plan, s3Key, userId: "anon" });

    return NextResponse.json(plan, { status: 200 });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: e.message ?? "Internal error" }, { status: 500 });
  }
}
