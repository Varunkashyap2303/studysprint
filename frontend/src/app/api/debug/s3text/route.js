// export const runtime = "nodejs";

// import { NextResponse } from "next/server";
// import { getAssignmentTextFromS3 } from "@/lib/TaskBreakdowns/s3Text";
// import { safeTrunc } from "@/lib/TaskBreakdowns/debugLLM";

// export async function POST(req) {
//   try {
//     const { s3Key } = await req.json();
//     if (!s3Key) return NextResponse.json({ error: "Missing s3Key" }, { status: 400 });

//     const text = await getAssignmentTextFromS3(s3Key);
//     return NextResponse.json({
//       ok: true,
//       length: text?.length || 0,
//       preview: safeTrunc(text, 800),
//     });
//   } catch (e) {
//     console.error("[debug/s3text]", e);
//     return NextResponse.json({ error: String(e.message || e) }, { status: 500 });
//   }
// }
