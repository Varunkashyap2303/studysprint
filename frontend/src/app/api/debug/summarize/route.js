// // src/app/api/debug/summarize/route.js
// export const runtime = "nodejs";
// import { NextResponse } from "next/server";
// import { getAssignmentTextFromS3 } from "@/lib/TaskBreakdowns/s3Text";
// import { prepareBriefForLLM } from "@/lib/TaskBreakdowns/brief";

// export async function POST(req) {
//   try {
//     const { s3Key, rawText } = await req.json();

//     let text = rawText ?? null;
//     if (!text && s3Key) text = await getAssignmentTextFromS3(s3Key);

//     if (!text || text.trim().length < 30) {
//       return NextResponse.json({ ok: false, error: "Extraction returned empty/short text." }, { status: 200 });
//     }

//     const brief = prepareBriefForLLM(text);
//     return NextResponse.json({
//       ok: true,
//       input_length: text.length,
//       brief_length: brief.length,
//       brief_preview: brief.slice(0, 800),
//     });
//   } catch (e) {
//     return NextResponse.json({ error: String(e?.message || e) }, { status: 500 });
//   }
// }
