import { planParser, plannerPrompt, estimatorPrompt, criticPrompt, llm, constraintsText, SYSTEM_TEXT } from "./lc";
import { PlanSchema } from "./types";

// Single-pass orchestrator (Planner -> Estimator -> Critic)
export async function runOnce({ briefText, deadlineISO, courseContext, hoursAvailablePerDay }) {
  const constraints = constraintsText(deadlineISO, courseContext, hoursAvailablePerDay);

  const plan1 = await plannerPrompt
    .pipe(llm.withStructuredOutput(planParser))
    .invoke({ system: SYSTEM_TEXT, brief: briefText, constraints });

  const plan2 = await estimatorPrompt
    .pipe(llm.withStructuredOutput(planParser))
    .invoke({ system: SYSTEM_TEXT, plan: plan1 });

  const plan3 = await criticPrompt
    .pipe(llm.withStructuredOutput(planParser))
    .invoke({ system: SYSTEM_TEXT, plan: plan2 });

  return PlanSchema.parse(plan3); // runtime validation guardrail
}
