// export const runtime = "nodejs";

// import { NextResponse } from "next/server";
// import { getAssignmentTextFromS3 } from "@/lib/TaskBreakdowns/s3Text.js";
// import { prepareBriefForLLM } from "@/lib/TaskBreakdowns/brief.js";
// import {
//   plannerPrompt,
//   estimatorPrompt,
//   criticPrompt,
//   llmJSON,
//   SYSTEM_TEXT,
//   constraintsText,
// } from "@/lib/TaskBreakdowns/lc.js";
// import { buildEvidence } from "@/lib/TaskBreakdowns/evidence.js";
// import { topicSignature } from "@/lib/TaskBreakdowns/textsig";
// import { parseOrRepair, callJsonChain, safeTrunc } from "@/lib/debugLLM.js";
// import { PlanSchema } from "@/lib/TaskBreakdowns/types";
// import { planContainsBanned, topicCoverage } from "@/lib/guardrails.js";

// export async function POST(req) {
//   try {
//     const { s3Key, rawText, deadlineISO, courseContext, hoursAvailablePerDay } =
//       await req.json();
//     const full = rawText ?? (s3Key ? await getAssignmentTextFromS3(s3Key) : "");
//     if (!full)
//       return NextResponse.json({ error: "No brief text" }, { status: 400 });

//     const brief = await prepareBriefForLLM(full);
//     const evidence = buildEvidence(brief, { max: 24 });
//     const evidenceBlock = evidence.map((e) => `${e.id}: ${e.text}`).join("\n");
//     const topicTerms = topicSignature(brief, { max: 8 });
//     const topic = topicTerms.slice(0, 6).join(", ");
//     const constraints = constraintsText(
//       deadlineISO,
//       courseContext,
//       hoursAvailablePerDay
//     );

//     // Planner
//     const planMsg = await plannerPrompt.pipe(llmJSON).invoke({
//       system: SYSTEM_TEXT,
//       brief,
//       constraints,
//       evidence: evidenceBlock,
//       topic,
//     });
//     const planRaw = planMsg.content;
//     const planJson = await parseOrRepair(
//       Array.isArray(planRaw) ? planRaw[0]?.text ?? "" : String(planRaw)
//     );

//     // Estimator
//     const est = await estimatorPrompt.pipe(llmJSON).invoke({
//       system: SYSTEM_TEXT,
//       plan: JSON.stringify(planJson),
//     });
//     const estRaw = est.content;
//     const estJson = await parseOrRepair(
//       Array.isArray(estRaw) ? estRaw[0]?.text ?? "" : String(estRaw)
//     );

//     // Critic
//     const crit = await criticPrompt.pipe(llmJSON).invoke({
//       system: SYSTEM_TEXT,
//       plan: JSON.stringify(estJson),
//       evidence: evidenceBlock,
//       topic,
//       feedback: "",
//     });
//     const critRaw = crit.content;
//     const critJson = await parseOrRepair(
//       Array.isArray(critRaw) ? critRaw[0]?.text ?? "" : String(critRaw)
//     );

//     // Metrics
//     const banned = planContainsBanned(critJson);
//     const coverage = topicCoverage(critJson, topicTerms);

//     // Optional: validate (stripping evidence_ids if your Zod schema doesn’t include it)
//     const finalPlan = (() => {
//       const tasks = Array.isArray(critJson?.tasks)
//         ? critJson.tasks.map((t) => {
//             const { evidence_ids, ...rest } = t || {};
//             return rest;
//           })
//         : [];
//       return { ...critJson, tasks };
//     })();
//     let zodOk = true,
//       zodError = null;
//     try {
//       PlanSchema.parse(finalPlan);
//     } catch (e) {
//       zodOk = false;
//       zodError = String(e);
//     }

//     return NextResponse.json({
//       ok: zodOk,
//       errors: zodOk ? [] : [zodError],
//       brief: { length: brief.length, preview: safeTrunc(brief) },
//       evidence: evidence.slice(0, 6),
//       topic,
//       planner: { raw_preview: safeTrunc(planRaw), json: planJson },
//       estimator: { raw_preview: safeTrunc(estRaw), json: estJson },
//       critic: { raw_preview: safeTrunc(critRaw), json: critJson },
//       guardrails: { banned, coveragePct: Math.round(coverage * 100) },
//       final_validation: { zodOk },
//     });
//   } catch (e) {
//     console.error("[debug/pipeline]", e);
//     return NextResponse.json(
//       { error: String(e.message || e) },
//       { status: 500 }
//     );
//   }
// }
