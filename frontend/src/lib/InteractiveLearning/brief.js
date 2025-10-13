import { ChatOpenAI } from "@langchain/openai";
import { PromptTemplate } from "@langchain/core/prompts";

// Small, cheap model for compression
const summarizer = new ChatOpenAI({
  model: process.env.OPENAI_MODEL_SUMMARY || process.env.OPENAI_MODEL || "gpt-4o-mini",
  temperature: 0.1,
  maxTokens: 500,
  maxRetries: 0,
  timeout: 45_000,
});

function toText(msg) {
  if (!msg) return "";
  const c = msg.content;
  if (typeof c === "string") return c;
  if (Array.isArray(c)) return c.map(p => (typeof p === "string" ? p : p?.text ?? "")).join("");
  return "";
}

// Keep headings, definitions, formulas, lists, and short lines that look factual
function stripNoiseForStudy(text) {
  if (!text) return "";
  let t = text.replace(/\u0000/g, "").replace(/\r/g, "\n");

  const keep = [];
  const lines = t.split(/\n/);

  // Heuristics to retain key study material (feel free to tweak)
  const reKeep =
    /(definition|means|is called|refers to|aka|for example|e\.g\.)\b|^[-*•]\s+|^[A-Z][A-Za-z0-9 ,:&/-]{2,}\:$|formula|theorem|lemma|proof|property|law|principle|workflow|algorithm|complexity|time\s*complexity|space\s*complexity|process|steps|stages|causes|effects|advantages|disadvantages|pros|cons|key|important|note|summary|overview|introduction|conclusion|result|finding|evidence|method|methodology|equation|=|Δ|∑|∫|→|≤|≥|^\d+\)/i;

  for (let i = 0; i < lines.length; i++) {
    const L = lines[i].trim();
    if (!L) continue;
    if (L.length <= 140) keep.push(L);                 // short, likely atomic fact
    else if (reKeep.test(L)) keep.push(L);             // matches study signals
  }

  if (keep.length >= 10) t = keep.join("\n");
  t = t.replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  return t;
}

async function compressChunk(raw) {
  const prompt = new PromptTemplate({
    template: `
Compress study material into crisp bullets for quiz/flashcard creation.
Include only:
- core concepts & definitions
- key facts, dates, figures, constants
- processes/steps & cause→effect chains
- important formulas/equations (simple form)
- contrasts (X vs Y), pros/cons, assumptions/constraints
Keep domain terms verbatim. ≤ 180 words. No fluff.

[INPUT]
{raw}
`.trim(),
    inputVariables: ["raw"],
  });
  const msg = await prompt.pipe(summarizer).invoke({ raw });
  return toText(msg).trim();
}

/**
 * Prepare a brief for quiz/flashcard generation:
 * 1) strip noise toward study signals
 * 2) if still long, chunk (max 3), compress each
 * 3) reduce to one brief
 * 4) hard cap size
 */
export async function prepareStudyBriefForLLM(rawText) {
  const CLEAN = stripNoiseForStudy(rawText);

  const SOFT_CHAR = Number(process.env.SUMMARY_SOFT_CHAR || 3000); // ~750 tokens
  const HARD_CHAR = Number(process.env.SUMMARY_HARD_CHAR || 6000); // safety cap
  if (CLEAN.length <= SOFT_CHAR) return CLEAN;

  const maxChunks = 3;
  const chunkSize = Math.ceil(Math.min(CLEAN.length, 9000) / maxChunks);
  const chunks = [];
  for (let i = 0; i < Math.min(maxChunks, Math.ceil(CLEAN.length / chunkSize)); i++) {
    chunks.push(CLEAN.slice(i * chunkSize, (i + 1) * chunkSize));
  }

  const partials = [];
  for (const ch of chunks) {
    /* eslint-disable no-await-in-loop */
    partials.push(await compressChunk(ch));
    await new Promise(r => setTimeout(r, 200)); // gentle spacing
    /* eslint-enable no-await-in-loop */
  }

  const reducerPrompt = new PromptTemplate({
    template: `
Fuse bullets into a single compact study brief for quiz/flashcard generation.
- keep bullet style
- preserve facts, terms, formulas, steps
- ≤ 220 words

[PARTIALS]
{bullets}
`.trim(),
    inputVariables: ["bullets"],
  });
  const reducedMsg = await reducerPrompt.pipe(summarizer).invoke({ bullets: partials.join("\n\n") });
  const reduced = toText(reducedMsg).trim();

  const finalBrief = (reduced || CLEAN).slice(0, HARD_CHAR);
  return finalBrief;
}
