// export const runtime = "nodejs";

// import { NextResponse } from "next/server";
// import { criticPrompt, llmJSON, SYSTEM_TEXT } from "@/lib/lc.js";
// import { callJsonChain, safeTrunc } from "@/lib/debugLLM.js";

// export async function POST(req) {
//   try {
//     const { plan, evidenceItems = [], topic = "", feedback = "" } = await req.json();
//     if (!plan) return NextResponse.json({ error: "Missing plan" }, { status: 400 });

//     const evidenceBlock = Array.isArray(evidenceItems) && evidenceItems.length
//       ? evidenceItems.map(e => `${e.id}: ${e.text}`).join("\n")
//       : "";

//     const chain = criticPrompt.pipe(llmJSON);
//     const { raw, json } = await callJsonChain(chain, {
//       system: SYSTEM_TEXT,
//       plan: typeof plan === "string" ? plan : JSON.stringify(plan),
//       evidence: evidenceBlock,
//       topic,
//       feedback,
//     });

//     return NextResponse.json({
//       ok: !!json,
//       raw_preview: safeTrunc(raw),
//       critiqued_plan: json ?? null,
//     });
//   } catch (e) {
//     console.error("[debug/critic]", e);
//     return NextResponse.json({ error: String(e.message || e) }, { status: 500 });
//   }
// }
