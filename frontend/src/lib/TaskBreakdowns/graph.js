import { StateGraph, END } from "@langchain/langgraph";
import { plannerPrompt, estimatorPrompt, criticPrompt, llm, planParser, constraintsText, SYSTEM_TEXT } from "./lc";
import { PlanSchema } from "./types";

const g = new StateGraph({
  channels: {
    briefText: null,
    deadlineISO: null,
    courseContext: null,
    hoursAvailablePerDay: null,
    plan: null,
    iter: 0,
    maxIters: 1
  }
});

g.addNode("plan", async (s) => {
  const constraints = constraintsText(s.deadlineISO, s.courseContext, s.hoursAvailablePerDay);
  const plan = await plannerPrompt.pipe(llm.withStructuredOutput(planParser))
    .invoke({ system: SYSTEM_TEXT, brief: s.briefText, constraints });
  return { ...s, plan };
});

g.addNode("estimate", async (s) => {
  const plan = await estimatorPrompt.pipe(llm.withStructuredOutput(planParser))
    .invoke({ system: SYSTEM_TEXT, plan: s.plan });
  return { ...s, plan };
});

g.addNode("critic", async (s) => {
  const plan = await criticPrompt.pipe(llm.withStructuredOutput(planParser))
    .invoke({ system: SYSTEM_TEXT, plan: s.plan });
  return { ...s, plan, iter: (s.iter ?? 0) + 1 };
});

g.addEdge("plan", "estimate");
g.addEdge("estimate", "critic");
g.addConditionalEdges("critic", (s) => (s.iter < (s.maxIters ?? 1) ? "estimate" : END), {
  estimate: "estimate",
  [END]: END
});

export const graph = g.compile();

export async function runGraph({ briefText, deadlineISO, courseContext, hoursAvailablePerDay, maxIters = 1 }) {
  const res = await graph.invoke({ briefText, deadlineISO, courseContext, hoursAvailablePerDay, iter: 0, maxIters });
  return PlanSchema.parse(res.plan);
}
