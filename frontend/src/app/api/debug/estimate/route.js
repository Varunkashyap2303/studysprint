// export const runtime = "nodejs";

// import { NextResponse } from "next/server";
// import { estimatorPrompt, llmJSON, SYSTEM_TEXT } from "@/lib/lc.js";
// import { callJsonChain, safeTrunc } from "@/lib/debugLLM.js";

// export async function POST(req) {
//   try {
//     const { plan } = await req.json();
//     if (!plan) return NextResponse.json({ error: "Missing plan" }, { status: 400 });

//     const chain = estimatorPrompt.pipe(llmJSON);
//     const { raw, json } = await callJsonChain(chain, {
//       system: SYSTEM_TEXT,
//       plan: typeof plan === "string" ? plan : JSON.stringify(plan),
//     });

//     return NextResponse.json({
//       ok: !!json,
//       raw_preview: safeTrunc(raw),
//       estimated_plan: json ?? null,
//     });
//   } catch (e) {
//     console.error("[debug/estimate]", e);
//     return NextResponse.json({ error: String(e.message || e) }, { status: 500 });
//   }
// }
