import { StateGraph, END, START } from "@langchain/langgraph";
import { llm, tagPrompt, quizPrompt, cardsPrompt, criticPrompt, parseStructured,
  quizSchema, cardsSchema, criticSchema } from "./lc.js";
import { z } from "zod";

const GraphState = z.object({
  pdfText: z.string(),
  chunks: z.array(z.object({ chunk: z.string(), start: z.number(), end: z.number() })).default([]),
  topics: z.array(z.string()).default([]),
  quizzes: z.array(z.any()).default([]),
  flashcards: z.array(z.any()).default([]),
  warnings: z.array(z.string()).default([]),
  meta: z.object({ model: z.string().optional(), chunk_count: z.number().optional() }).default({}),
});

function smartSplit(text, target = 1800) {
  const paras = text.split(/\n{2,}/);
  const chunks = [];
  let cur = "", start = 0, pos = 0;

  for (const p of paras) {
    const addition = (cur ? "\n\n" : "") + p;
    if ((cur + addition).length > target && cur) {
      chunks.push({ chunk: cur.trim(), start, end: pos });
      start = pos;
      cur = p;
    } else {
      cur += addition;
    }
    pos += addition.length;
  }
  if (cur.trim()) chunks.push({ chunk: cur.trim(), start, end: pos });
  return chunks;
}

const nodeChunk = async (state) => {
  const chunks = smartSplit(state.pdfText);
  return { ...state, chunks, meta: { ...state.meta, chunk_count: chunks.length } };
};

const nodeTag = async (state) => {
  const model = llm();
  const topics = [];
  for (const c of state.chunks) {
    const r = await model.invoke(tagPrompt(c.chunk));
    const tag =
      (Array.isArray(r.content) && r.content[0] && r.content[0].text) ||
      (typeof r.content === "string" ? r.content : "General");
    topics.push(String(tag).trim() || "General");
  }
  return { ...state, topics };
};

const nodeQuiz = async (state) => {
  const model = llm();
  const all = [];
  for (let i = 0; i < state.chunks.length; i++) {
    const chunk = state.chunks[i].chunk;
    const topic = state.topics[i] || "General";
    const items = await parseStructured(model, quizPrompt(chunk, topic), quizSchema);
    items.forEach(q => q.topic = topic);
    all.push(...items);
  }
  return { ...state, quizzes: all };
};

const nodeCards = async (state) => {
  const model = llm();
  const all = [];
  for (let i = 0; i < state.chunks.length; i++) {
    const chunk = state.chunks[i].chunk;
    const topic = state.topics[i] || "General";
    const items = await parseStructured(model, cardsPrompt(chunk, topic), cardsSchema);
    items.forEach(c => c.topic = topic);
    all.push(...items);
  }
  return { ...state, flashcards: all };
};

const nodeCritic = async (state) => {
  const model = llm();
  const warnings = await parseStructured(
    model,
    criticPrompt(JSON.stringify(state.quizzes), JSON.stringify(state.flashcards)),
    criticSchema
  );
  return { ...state, warnings };
};

const nodeRefine = async (state) => state;

export function buildAgentGraph() {
  const graph = new StateGraph({
    channels: GraphState,
  })
    .addNode("chunk", nodeChunk)
    .addNode("tag", nodeTag)
    .addNode("quiz", nodeQuiz)
    .addNode("cards", nodeCards)
    .addNode("critic", nodeCritic)
    .addNode("refine", nodeRefine)
    .addEdge(START, "chunk")
    .addEdge("chunk", "tag")
    .addEdge("tag", "quiz")
    .addEdge("quiz", "cards")
    .addEdge("cards", "critic")
    .addEdge("critic", "refine")
    .addEdge("refine", END);

  return graph.compile();
}

export async function runAgentGraph(pdfText) {
  const app = buildAgentGraph();
  const finalState = await app.invoke({ pdfText });
  return {
    meta: { model: "gpt-4o-mini", chunk_count: finalState.meta?.chunk_count ?? 0 },
    quizzes: finalState.quizzes,
    flashcards: finalState.flashcards,
    warnings: finalState.warnings,
  };
}
