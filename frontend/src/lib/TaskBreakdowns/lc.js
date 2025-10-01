// src/lib/lc.js
import { ChatOpenAI } from "@langchain/openai";
import { PromptTemplate } from "@langchain/core/prompts";

export const llm = new ChatOpenAI({
  model: process.env.OPENAI_MODEL || "gpt-4o-mini",
  temperature: 0,
  topP: 0.1,
  maxTokens: 900,
  maxRetries: 0,
  timeout: 60_000,
});

export const llmJSON = llm.bind({
  response_format: { type: "json_object" },
});

const SYSTEM = `
You are Planner/Estimator/Critic. Produce a short, feasible task plan.
RULES:
- Return ONLY valid RFC8259 JSON on one line. No prose, no code fences.
- 6–8 tasks total; small and concrete.
- rationale <= 20 words; acceptance_criteria <= 2 per task.
- categories: research | writing | analysis | implementation | review | admin
- Do not invent facts. Stay grounded in evidence or keep tasks generic (at most 2 generic tasks).
- Each task MUST include an "evidence_ids" array referencing provided Evidence IDs (e.g., ["E-002"]).
- If a task is generic (organizational), use "evidence_ids": ["E-GEN"] (max 2 such tasks).
- Absolutely avoid unrelated domains (e.g., PDF stream/compression, Flatland).
`.trim();

export const SYSTEM_TEXT = SYSTEM;

export const plannerPrompt = new PromptTemplate({
  template: `
{system}

[Evidence]
List of snippets from the user's brief. Use them to ground tasks.
{evidence}

[Brief]
{brief}

[Constraints]
{constraints}

[Planner]
Create JSON with fields:
- assignment_title (string)
- high_level_objectives (string[])
- assumed_constraints (string[])
- tasks: array of {{
    id "T-###", title, rationale, acceptance_criteria[], estimated_minutes 0,
    confidence 0.7, dependencies[], category, artifacts[], risk_notes (nullable string),
    evidence_ids (array of Evidence IDs)
  }}
- critical_path (string[])
- suggested_timeline: null
- notes_for_student (string[])

JSON ONLY. ONE LINE. NO MARKDOWN.
`.trim(),
  inputVariables: ["system", "brief", "constraints", "evidence"],
});

export const estimatorPrompt = new PromptTemplate({
  template: `
{system}

[Estimator]
Given the plan JSON, fill:
- estimated_minutes: realistic (15–240 typical)
- confidence: 0.5–0.9
- adjust minimal dependencies
Do NOT remove evidence_ids. JSON ONLY, ONE LINE.

[Plan]
{plan}
`.trim(),
  inputVariables: ["system", "plan"],
});

export const criticPrompt = new PromptTemplate({
  template: `
{system}

[Critic]
Fix overlaps/gaps; ensure 6–8 tasks; keep rationale/criteria short.
STRICT:
- Each task MUST have at least one evidence_id present in [Evidence] or "E-GEN".
- Max 2 tasks may use "E-GEN".
- Remove any off-topic tasks (e.g., PDF stream/compression, Flatland).
- Keep JSON valid, ONE LINE.

[Evidence]
{evidence}

[Feedback]
{feedback}

[Plan]
{plan}
`.trim(),
  inputVariables: ["system", "plan", "evidence", "feedback"],
});

export function constraintsText(deadlineISO, courseContext, hoursPerDay) {
  return (
    [
      deadlineISO ? `Deadline (ISO): ${deadlineISO}` : null,
      courseContext ? `Course Context: ${courseContext}` : null,
      hoursPerDay ? `Hours/day available: ${hoursPerDay}` : null,
    ].filter(Boolean).join("\n") || "No explicit constraints."
  );
}
