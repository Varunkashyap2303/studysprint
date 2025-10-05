import {
  plannerPrompt,
  estimatorPrompt,
  criticPrompt,
  llmJSON,
  constraintsText,
  SYSTEM_TEXT,
} from "./lc.js";
import { PlanSchema } from "./types.js";
import { prepareBriefForLLM } from "./brief.js";
import { buildEvidence } from "./evidence.js";

// --- utils ---
function toText(msg) {
  const c = msg?.content;
  if (typeof c === "string") return c;
  if (Array.isArray(c)) return c.map(p => (typeof p === "string" ? p : p?.text ?? "")).join("");
  return "";
}
function stripFences(s) {
  if (!s) return "";
  let t = s.trim();
  if (t.startsWith("```")) t = t.replace(/^```(?:json)?\s*/i, "").replace(/```$/i, "").trim();
  return t.replace(/^\uFEFF/, "").trim();
}
function tryParse(x) { try { return JSON.parse(x); } catch { return null; } }
function sliceBalancedJson(s) {
  const str = String(s);
  let start = -1, depth = 0, inStr = false, esc = false;
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (inStr) {
      if (esc) esc = false;
      else if (ch === "\\") esc = true;
      else if (ch === '"') inStr = false;
      continue;
    }
    if (ch === '"') { inStr = true; continue; }
    if (ch === "{") { if (depth === 0) start = i; depth++; }
    else if (ch === "}") { depth--; if (depth === 0 && start !== -1) return str.slice(start, i + 1); }
  }
  return null;
}
async function parseOrRepair(raw) {
  if (!raw) return null;
  let p = tryParse(raw); if (p) return p;
  const nf = stripFences(raw);
  p = tryParse(nf); if (p) return p;
  const cand = sliceBalancedJson(nf);
  if (cand) {
    p = tryParse(cand.replace(/,\s*([}\]])/g, "$1"));
    if (p) return p;
  }
  try {
    const { jsonrepair } = await import("jsonrepair");
    return tryParse(jsonrepair(nf));
  } catch { return null; }
}
async function callJsonChain(prompt, vars) {
  const msg = await prompt.pipe(llmJSON).invoke(vars);
  const raw = toText(msg);
  const json = await parseOrRepair(raw);
  if (!json) {
    console.error("⚠️ Raw model output (truncated):", String(raw).slice(0, 500));
    throw new Error("Model did not return valid JSON.");
  }
  return json;
}

// --- evidence coverage checks ---
function coverageScore(plan, evidenceIds) {
  if (!plan?.tasks?.length) return 1;
  const eSet = new Set(evidenceIds);
  let hits = 0, genCount = 0;
  for (const t of plan.tasks) {
    const ids = Array.isArray(t?.evidence_ids) ? t.evidence_ids : [];
    if (ids.includes("E-GEN")) genCount++;
    if (ids.some(id => eSet.has(id) || id === "E-GEN")) hits++;
  }
  const ratio = hits / plan.tasks.length;
  return { ratio, genCount };
}
function stripEvidence(plan) {
  if (!plan?.tasks) return plan;
  return {
    ...plan,
    tasks: plan.tasks.map(t => {
      const { evidence_ids, ...rest } = t || {};
      return rest;
    }),
  };
}

// --- main ---
export async function runOnce({ briefText, deadlineISO, courseContext, hoursAvailablePerDay }) {
  const constraints = constraintsText(deadlineISO, courseContext, hoursAvailablePerDay);
  const briefForModel = await prepareBriefForLLM(briefText || "");

  // 1) Build evidence list (IDs + quotes)
  const ev = buildEvidence(briefForModel, { max: 24 });

  console.log("[agents] evidence.n=", ev.length, "first=", ev[0]?.text?.slice(0,120));

  const evidenceBlock = ev.map(e => `${e.id}: ${e.text}`).join("\n");
  const evidenceIds = ev.map(e => e.id);

  // 2) Planner
  const plan1 = await callJsonChain(plannerPrompt, {
    system: SYSTEM_TEXT, brief: briefForModel, constraints, evidence: evidenceBlock,
  });

  // 3) Estimator
  const plan2 = await callJsonChain(estimatorPrompt, {
    system: SYSTEM_TEXT, plan: JSON.stringify(plan1),
  });

  // 4) Critic (with strict evidence rules)
  let plan3 = await callJsonChain(criticPrompt, {
    system: SYSTEM_TEXT, plan: JSON.stringify(plan2), evidence: evidenceBlock, feedback: "",
  });

  // 5) If poor coverage or too many E-GEN, re-critic once
  const { ratio, genCount } = coverageScore(plan3, evidenceIds);
  if (ratio < 0.9 || genCount > 2) {
    const feedback = `Evidence coverage too low (coverage=${Math.round(ratio*100)}%, E-GEN=${genCount}). 
Each task must cite at least one valid Evidence ID from the list (E-###). 
At most 2 tasks may use E-GEN for generic study workflow. 
Remove any off-topic items (e.g., PDF stream/compression, Flatland). 
Fix and return full JSON on one line.`;
    plan3 = await callJsonChain(criticPrompt, {
      system: SYSTEM_TEXT, plan: JSON.stringify(plan3), evidence: evidenceBlock, feedback,
    });
  }

  // 6) Strip evidence_ids before Zod validation to keep your schema unchanged
  const finalPlan = stripEvidence(plan3);

  // 7) Validate with your existing schema
  return PlanSchema.parse(finalPlan);
}
