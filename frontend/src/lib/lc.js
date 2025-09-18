import { ChatOpenAI } from "@langchain/openai";
import { PromptTemplate } from "@langchain/core/prompts";

// Main model for planning; allow a bit more output to avoid truncation
export const llm = new ChatOpenAI({
  model: process.env.OPENAI_MODEL || "gpt-4o-mini",
  temperature: 0.2,
  maxTokens: 900,   // was 650; give the JSON room to finish
  maxRetries: 0,
  timeout: 60_000,
});

// Force the model to emit a single JSON object
export const llmJSON = llm.bind({
  response_format: { type: "json_object" },
});

const SYSTEM = `
You are a trio (Planner, Estimator, Critic). Be concise.
Return ONLY a JSON object (no prose, no code fences). Keep values short.
- tasks: 6–8 total
- rationale ≤ 20 words
- acceptance_criteria ≤ 2 items per task
- numbers realistic; dependencies minimal
- suggested_timeline: null unless absolutely necessary
- OUTPUT MUST BE SINGLE-LINE MINIFIED JSON
- Ensure valid RFC 8259 JSON. No comments. No trailing commas.
`.trim();

export const SYSTEM_TEXT = SYSTEM;

export const plannerPrompt = new PromptTemplate({
  template: `
{system}

[Planner]
Create a dependency-aware plan of 6–8 small tasks (30–120 min typical).
Top-level fields:
- assignment_title (string)
- high_level_objectives (string[])
- assumed_constraints (string[])
- tasks (array of objects with: id "T-###", title, rationale ≤20 words, acceptance_criteria ≤2 items, estimated_minutes 0, confidence 0.7, dependencies[], category one of research|writing|analysis|implementation|review|admin, artifacts[])
- critical_path (string[])
- suggested_timeline (null)
- notes_for_student (string[])

[Brief] (may be condensed)
{brief}

[Constraints]
{constraints}

Return JSON ONLY. ONE LINE. NO MARKDOWN.
`.trim(),
  inputVariables: ["system", "brief", "constraints"],
});

export const estimatorPrompt = new PromptTemplate({
  template: `
{system}

[Estimator]
Given the plan JSON, fill:
- estimated_minutes: 15–240 typical
- confidence: 0.5–0.9
- minimal dependency fixes
Return full JSON (same shape). ONE LINE. NO MARKDOWN. Valid RFC 8259 JSON.

[Plan]
{plan}
`.trim(),
  inputVariables: ["system", "plan"],
});

export const criticPrompt = new PromptTemplate({
  template: `
{system}

[Critic]
Fix overlaps, gaps, unrealistic estimates; ensure feasibility vs constraints.
Keep tasks 6–8; criteria ≤2; rationale ≤20 words.
Set suggested_timeline to null unless a deadline requires dates.
Return full JSON ONLY. ONE LINE. NO MARKDOWN. Valid RFC 8259 JSON.

[Plan]
{plan}
`.trim(),
  inputVariables: ["system", "plan"],
});

export function constraintsText(deadlineISO, courseContext, hoursPerDay) {
  return (
    [
      deadlineISO ? `Deadline (ISO): ${deadlineISO}` : null,
      courseContext ? `Course Context: ${courseContext}` : null,
      hoursPerDay ? `Hours/day available: ${hoursPerDay}` : null,
    ]
      .filter(Boolean)
      .join("\n") || "No explicit constraints."
  );
}
