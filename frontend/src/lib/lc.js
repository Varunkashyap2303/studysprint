import { ChatOpenAI } from "@langchain/openai";
import { StructuredOutputParser } from "@langchain/core/output_parsers";
import { PromptTemplate } from "@langchain/core/prompts";
import { PlanSchema } from "./types";

export const llm = new ChatOpenAI({
  model: process.env.OPENAI_MODEL || "gpt-4o-mini",
  temperature: 0.2
});

export const planParser = StructuredOutputParser.fromZodSchema(PlanSchema);

const SYSTEM = `
You are a cooperative trio of agents (Planner, Estimator, Critic) for student assignments.
Always return STRICT JSON matching the provided schema. No extra prose.
`;

export const plannerPrompt = new PromptTemplate({
  template: `
{system}
[Planner]
Create a dependency-aware plan with 6-20 small tasks (30-120 min typical). Cover research, outline, drafting, revision, citations, and final QA.
Each task MUST have: id ("T-###"), title, rationale, acceptance_criteria[], dependencies[], estimated_minutes (0 ok-Estimator will fill), confidence (0.7 default ok), category, artifacts[] (optional).
Include: assignment_title, high_level_objectives[], assumed_constraints[], critical_path[].

[Brief]
{brief}

[Constraints]
{constraints}

Return JSON per schema ONLY (no commentary).
`,
  inputVariables: ["system", "brief", "constraints"]
});

export const estimatorPrompt = new PromptTemplate({
  template: `
{system}
[Estimator]
Given the plan JSON, fill/adjust:
- estimated_minutes: clamp typical tasks to 15-240 (justify longer only if necessary)
- confidence: set between 0.5 and 0.9
- fix dependencies minimally if needed to reflect real order
Return full JSON (same schema).

[Plan]
{plan}
`,
  inputVariables: ["system", "plan"]
});

export const criticPrompt = new PromptTemplate({
  template: `
{system}
[Critic]
Audit coverage vs brief, overlap, missing acceptance criteria, unrealistic estimates, dependency problems, and feasibility given constraints (deadline if present).
Revise minimally. If deadline exists, optionally add suggested_timeline[] (ISO start/end).
Return full JSON (same schema).

[Plan]
{plan}
`,
  inputVariables: ["system", "plan"]
});

export function constraintsText(deadlineISO, courseContext, hoursPerDay) {
  return [
    deadlineISO ? `Deadline (ISO): ${deadlineISO}` : null,
    courseContext ? `Course Context: ${courseContext}` : null,
    hoursPerDay ? `Hours/day available: ${hoursPerDay}` : null
  ].filter(Boolean).join("\n") || "No explicit constraints.";
}

export const SYSTEM_TEXT = SYSTEM;
