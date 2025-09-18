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

/** Convert LC message to string */
function toText(msg) {
  if (!msg) return "";
  const c = msg.content;
  if (typeof c === "string") return c;
  if (Array.isArray(c)) return c.map((p) => (typeof p === "string" ? p : p?.text ?? "")).join("");
  return "";
}

/** Strip code fences and common wrappers */
function stripFences(s) {
  if (!s) return "";
  let t = s.trim();
  if (t.startsWith("```")) {
    t = t.replace(/^```(?:json)?\s*/i, "").replace(/```$/i, "").trim();
  }
  t = t.replace(/^\uFEFF/, "").trim();
  return t;
}

function tryParse(jsonish) {
  try {
    return JSON.parse(jsonish);
  } catch {
    return null;
  }
}

/** Find a top-level balanced JSON object substring */
function sliceBalancedJson(s) {
  const str = String(s);
  let start = -1;
  let depth = 0;
  let inStr = false;
  let esc = false;

  for (let i = 0; i < str.length; i++) {
    const ch = str[i];

    if (inStr) {
      if (esc) {
        esc = false;
      } else if (ch === "\\") {
        esc = true;
      } else if (ch === '"') {
        inStr = false;
      }
      continue;
    }

    if (ch === '"') {
      inStr = true;
      continue;
    }

    if (ch === "{") {
      if (depth === 0) start = i;
      depth++;
    } else if (ch === "}") {
      depth--;
      if (depth === 0 && start !== -1) {
        return str.slice(start, i + 1);
      }
    }
  }
  return null;
}

/** Attempt to parse; if invalid, repair using jsonrepair, then parse again */
async function parseOrRepair(raw) {
  if (!raw) return null;

  // 1) direct
  let parsed = tryParse(raw);
  if (parsed) return parsed;

  // 2) strip code fences
  const noFences = stripFences(raw);
  parsed = tryParse(noFences);
  if (parsed) return parsed;

  // 3) largest balanced {...}
  const candidate = sliceBalancedJson(noFences);
  if (candidate) {
    // Remove trailing commas
    const cleaned = candidate.replace(/,\s*([}\]])/g, "$1");
    parsed = tryParse(cleaned);
    if (parsed) return parsed;
  }

  // 4) jsonrepair fallback (lazy import so dev stays fast)
  try {
    const { jsonrepair } = await import("jsonrepair");
    const repaired = jsonrepair(noFences);
    parsed = tryParse(repaired);
    if (parsed) return parsed;
  } catch {
    // ignore if not installed or can't repair
  }

  return null;
}

/** --- Category normalization to satisfy enum --- */
const ALLOWED_CATS = new Set([
  "research",
  "writing",
  "analysis",
  "implementation",
  "review",
  "admin",
]);

const CAT_ALIASES = {
  // common synonyms -> allowed enum
  design: "analysis",
  ideation: "analysis",
  planning: "analysis",
  outline: "analysis",
  prototype: "implementation",
  implement: "implementation",
  build: "implementation",
  coding: "implementation",
  develop: "implementation",
  refactor: "implementation",
  optimize: "analysis",
  optimization: "analysis",
  testing: "review",
  test: "review",
  qa: "review",
  verification: "review",
  validation: "review",
  proofreading: "review",
  editing: "review",
  edit: "review",
  documentation: "writing",
  docs: "writing",
  draft: "writing",
  summarize: "writing",
  sourcing: "research",
  literature: "research",
  reading: "research",
  annotate: "research",
  // admin-ish
  setup: "admin",
  submission: "admin",
  formatting: "admin",
  housekeeping: "admin",
};

function normalizeCategory(value) {
  if (value == null) return null;
  const raw = String(value).toLowerCase().trim();
  if (ALLOWED_CATS.has(raw)) return raw;
  if (CAT_ALIASES[raw]) return CAT_ALIASES[raw];
  // try loose mapping for words like "design spec", "unit testing"
  for (const [k, v] of Object.entries(CAT_ALIASES)) {
    if (raw.includes(k)) return v;
  }
  return null; // fallback to null, schema allows nullable
}

/** Keep plan compact between stages + sanitize category */
function clampPlanShape(plan) {
  if (!plan || typeof plan !== "object") return plan;

  const MAX_TASKS = 8;     // keep compact
  const MAX_CRIT = 2;
  const SHORT = (v, n = 140) => (typeof v === "string" ? v.slice(0, n) : v);

  plan.assignment_title = SHORT(plan.assignment_title, 140);

  if (Array.isArray(plan.high_level_objectives)) {
    plan.high_level_objectives = plan.high_level_objectives.map((s) => SHORT(s, 140)).slice(0, 6);
  } else {
    plan.high_level_objectives = [];
  }

  if (Array.isArray(plan.assumed_constraints)) {
    plan.assumed_constraints = plan.assumed_constraints.map((s) => SHORT(s, 140)).slice(0, 8);
  } else {
    plan.assumed_constraints = [];
  }

  if (Array.isArray(plan.tasks)) {
    plan.tasks = plan.tasks.slice(0, MAX_TASKS).map((t, i) => {
      const id = t?.id || `T-${String(i + 1).padStart(3, "0")}`;
      const title = SHORT(t?.title ?? `Task ${i + 1}`, 100);
      const rationale = SHORT(t?.rationale ?? "", 100);
      const estimated_minutes = Number.isFinite(t?.estimated_minutes) ? t.estimated_minutes : 0;
      const confidence = typeof t?.confidence === "number" ? t.confidence : 0.7;
      const dependencies = Array.isArray(t?.dependencies) ? t.dependencies.slice(0, 6) : [];
      const artifacts = Array.isArray(t?.artifacts) ? t.artifacts.slice(0, 6) : [];

      let acceptance_criteria = Array.isArray(t?.acceptance_criteria) ? t.acceptance_criteria : [];
      acceptance_criteria = acceptance_criteria.map((s) => SHORT(s, 100)).slice(0, MAX_CRIT);

      // sanitize category + always include risk_notes to satisfy schema
      const category = normalizeCategory(t?.category);
      const risk_notes = typeof t?.risk_notes === "string" ? SHORT(t.risk_notes, 140) : null;

      return {
        id,
        title,
        rationale,
        acceptance_criteria,
        estimated_minutes,
        confidence,
        dependencies,
        category,
        artifacts,
        risk_notes,
      };
    });
  } else {
    plan.tasks = [];
  }

  if (Array.isArray(plan.critical_path)) {
    plan.critical_path = plan.critical_path.slice(0, plan.tasks.length);
  } else {
    plan.critical_path = plan.tasks.map((t) => t.id);
  }

  plan.suggested_timeline = null;

  if (!Array.isArray(plan.notes_for_student)) {
    plan.notes_for_student = [];
  } else {
    plan.notes_for_student = plan.notes_for_student.map((s) => SHORT(s, 140)).slice(0, 6);
  }

  return plan;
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

// --- main orchestrator ---
export async function runOnce({ briefText, deadlineISO, courseContext, hoursAvailablePerDay }) {
  const constraints = constraintsText(deadlineISO, courseContext, hoursAvailablePerDay);

  // 1) Prepare brief to stay under limits
  const briefForModel = await prepareBriefForLLM(briefText || "");

  // 2) Planner → JSON
  const plan1 = clampPlanShape(
    await callJsonChain(plannerPrompt, {
      system: SYSTEM_TEXT,
      brief: briefForModel,
      constraints,
    })
  );

  // 3) Estimator → JSON
  const plan2 = clampPlanShape(
    await callJsonChain(estimatorPrompt, {
      system: SYSTEM_TEXT,
      plan: JSON.stringify(plan1),
    })
  );

  // 4) Critic → JSON
  const plan3 = clampPlanShape(
    await callJsonChain(criticPrompt, {
      system: SYSTEM_TEXT,
      plan: JSON.stringify(plan2),
    })
  );

  // 5) Validate & return
  return PlanSchema.parse(plan3);
}
