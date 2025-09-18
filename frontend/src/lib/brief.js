import { ChatOpenAI } from "@langchain/openai";
import { PromptTemplate } from "@langchain/core/prompts";

// Cheap, tight summarizer
const summarizer = new ChatOpenAI({
  model: process.env.OPENAI_MODEL_SUMMARY || process.env.OPENAI_MODEL || "gpt-4o-mini",
  temperature: 0.1,
  maxTokens: 500,   // small
  maxRetries: 0,
  timeout: 45_000
});

function toText(msg) {
  if (!msg) return "";
  const c = msg.content;
  if (typeof c === "string") return c;
  if (Array.isArray(c)) return c.map(p => (typeof p === "string" ? p : p?.text ?? "")).join("");
  return "";
}

function stripNoise(text) {
  if (!text) return "";
  let t = text.replace(/\u0000/g, "");
  // Keep only lines likely relevant to assignments
  const keepers = [];
  const lines = t.split(/\r?\n/);
  const re = /(assignment|task|objective|goal|deliverable|requirement|rubric|criteria|deadline|due|submission|format|word\s*count|length|citation|apa|ieee|harvard|abstract|keywords|introduction|conclusion)/i;
  for (let i = 0; i < lines.length; i++) {
    if (re.test(lines[i])) {
      for (let j = Math.max(0, i - 1); j <= Math.min(lines.length - 1, i + 1); j++) {
        keepers.push(lines[j]);
      }
    }
  }
  if (keepers.length >= 6) t = keepers.join("\n");
  t = t.replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  return t;
}

async function compressChunk(raw) {
  const prompt = new PromptTemplate({
    template: `
You compress assignment instructions to bullet points capturing ONLY:
- title/topic
- objectives
- deliverables (format, word count)
- constraints (deadline, citation style, required sections)
- grading/rubric keywords
Max 180 words. No fluff.

[INPUT]
{raw}`.trim(),
    inputVariables: ["raw"]
  });
  const msg = await prompt.pipe(summarizer).invoke({ raw });
  return toText(msg).trim();
}

/**
 * Prepare a brief for the planning chain while staying far under TPM:
 * 1) strip noise & keep only assignment-like lines
 * 2) if still long, chunk into 2-3 tiny pieces, compress each
 * 3) reduce the partials into one short brief
 * 4) hard cap final size
 */
export async function prepareBriefForLLM(rawText) {
  const CLEAN = stripNoise(rawText);

  const SOFT_CHAR = 3000;   // ~750 tokens
  const HARD_CHAR = 6000;   // final cap
  if (CLEAN.length <= SOFT_CHAR) return CLEAN;

  // Cut into at most 3 small chunks to avoid TPM spikes
  const maxChunks = 3;
  const chunkSize = Math.ceil(Math.min(CLEAN.length, 9000) / maxChunks);
  const chunks = [];
  for (let i = 0; i < Math.min(maxChunks, Math.ceil(CLEAN.length / chunkSize)); i++) {
    chunks.push(CLEAN.slice(i * chunkSize, (i + 1) * chunkSize));
  }

  const partials = [];
  for (const ch of chunks) {
    // tiny pause to spread tokens (helps TPM a bit)
    /* eslint-disable no-await-in-loop */
    partials.push(await compressChunk(ch));
    await new Promise(r => setTimeout(r, 300));
    /* eslint-enable no-await-in-loop */
  }

  // Reduce step
  const reducerPrompt = new PromptTemplate({
    template: `
Fuse bullets into one compact brief for a planning agent.
Keep bullet style. <= 220 words. Preserve only concrete requirements.

[PARTIALS]
{bullets}`.trim(),
    inputVariables: ["bullets"]
  });
  const reducedMsg = await reducerPrompt.pipe(summarizer).invoke({ bullets: partials.join("\n\n") });
  const reduced = toText(reducedMsg).trim();

  return (reduced || CLEAN).slice(0, HARD_CHAR);
}
