// src/lib/InteractiveLearning/langgraph.js

import { StateGraph, END, START } from "@langchain/langgraph";
import {
  llm,
  tagPrompt,
  quizPrompt,
  cardsPrompt,
  criticPrompt,
  parseStructured,
  quizSchema,
  cardsSchema,
  criticSchema,
} from "./lc.js";
import { z } from "zod";

console.log("[langgraph] module loaded");

// ---- Define channels as a plain Zod map (works across langgraph versions) ----
const Channels = {
  pdfText: z.string(), // required input at invoke()
  chunks: z
    .array(z.object({ chunk: z.string(), start: z.number(), end: z.number() }))
    .default([]),
  topics: z.array(z.string()).default([]),
  quizzes: z.array(z.any()).default([]),
  flashcards: z.array(z.any()).default([]),
  warnings: z.array(z.string()).default([]),
  meta: z.object({ model: z.string().optional(), chunk_count: z.number().optional() }).default({}),
};

// ---- Robust splitter ----
function smartSplit(text = "", target = 1800) {
  if (typeof text !== "string") text = String(text ?? "");
  const normalized = text.replace(/\r/g, "\n");
  const paras = normalized.split(/\n{2,}/);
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

  const MAX = Number(process.env.AGENT_MAX_CHUNKS || 0);
  if (MAX > 0 && chunks.length > MAX) chunks.splice(MAX);

  return chunks;
}

// ---- Nodes (return PARTIAL updates) ----
const nodeChunk = async (state) => {
  const len = typeof state?.pdfText === "string" ? state.pdfText.trim().length : 0;
  console.log("[nodeChunk] pdfText.len =", len, "preview:", (state?.pdfText || "").slice(0, 60));

  if (!state.pdfText || typeof state.pdfText !== "string" || state.pdfText.trim().length < 50) {
    throw new Error("pdfText missing or too short (need >= 50 chars).");
  }
  const chunks = smartSplit(state.pdfText);
  return { chunks, meta: { ...(state.meta || {}), chunk_count: chunks.length } };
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
  return { topics };
};

const nodeQuiz = async (state) => {
  const model = llm();
  const all = [];
  for (let i = 0; i < state.chunks.length; i++) {
    const chunk = state.chunks[i].chunk;
    const topic = state.topics[i] || "General";
    const items = await parseStructured(model, quizPrompt(chunk, topic), quizSchema);
    items.forEach((q) => (q.topic = topic));
    all.push(...items);
  }
  return { quizzes: all };
};

const nodeCards = async (state) => {
  const model = llm();
  const all = [];
  for (let i = 0; i < state.chunks.length; i++) {
    const chunk = state.chunks[i].chunk;
    const topic = state.topics[i] || "General";
    const items = await parseStructured(model, cardsPrompt(chunk, topic), cardsSchema);
    items.forEach((c) => (c.topic = topic));
    all.push(...items);
  }
  return { flashcards: all };
};

const nodeCritic = async (state) => {
  const model = llm();
  const warnings = await parseStructured(
    model,
    criticPrompt(JSON.stringify(state.quizzes), JSON.stringify(state.flashcards)),
    criticSchema
  );
  return { warnings };
};

const nodeFinalize = async (_state) => ({});

// ---- Build & run ----
export function buildAgentGraph() {
  const graph = new StateGraph({ channels: Channels })
    .addNode("chunk", nodeChunk)
    .addNode("tag", nodeTag)
    .addNode("quiz", nodeQuiz)
    .addNode("cards", nodeCards)
    .addNode("critic", nodeCritic)
    .addNode("finalize", nodeFinalize)
    .addEdge(START, "chunk")
    .addEdge("chunk", "tag")
    .addEdge("tag", "quiz")
    .addEdge("quiz", "cards")
    .addEdge("cards", "critic")
    .addEdge("critic", "finalize")
    .addEdge("finalize", END);

  return graph.compile();
}

/**
 * Accepts string or { pdfText } or { rawText } and normalizes input.
 */
export async function runAgentGraph(input) {
  const app = buildAgentGraph();

  let txt = "";
  if (typeof input === "string") txt = input;
  else if (input && typeof input === "object") txt = input.pdfText || input.rawText || "";

  if (typeof txt !== "string") txt = String(txt ?? "");
  const trimmed = txt.trim();

  console.log("[runAgentGraph] len:", trimmed.length, "preview:", trimmed.slice(0, 60));
  if (trimmed.length < 50) throw new Error("pdfText missing or too short (need >= 50 chars).");

  // pass only the channels you want to set initially
  const finalState = await app.invoke({ pdfText: trimmed });

  return {
    meta: { model: "gpt-4o-mini", chunk_count: finalState.meta?.chunk_count ?? 0 },
    quizzes: finalState.quizzes,
    flashcards: finalState.flashcards,
    warnings: finalState.warnings,
  };
}
