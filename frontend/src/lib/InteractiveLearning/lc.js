import { ChatOpenAI } from "@langchain/openai";
import { StructuredOutputParser } from "langchain/output_parsers";
import { z } from "zod";

export function llm(model = "gpt-4o-mini") {
  return new ChatOpenAI({ model, temperature: 0.2 });
}

export const tagPrompt = (chunk) => ([
  { role: "system", content: "You create 2-6 word topic tags. Be concrete and student-friendly." },
  { role: "user", content: `Text:\n${chunk}\n\nReturn ONLY the tag.` },
]);

export const quizSchema = z.array(
  z.union([
    z.object({
      type: z.literal("mcq"),
      question: z.string(),
      choices: z.array(z.object({
        label: z.string(),
        text: z.string(),
        correct: z.boolean(),
      })).min(2),
      answer_explanation: z.string().optional(),
    }),
    z.object({
      type: z.literal("short"),
      question: z.string(),
      answer: z.string(),
      answer_explanation: z.string().optional(),
    })
  ])
);

export const quizPrompt = (chunk, topic) => ([
  { role: "system", content: "You write ADHD-friendly quizzes: concise, unambiguous, concrete. Use simple language. Provide: 2 MCQs and 1 short-answer." },
  { role: "user", content:
`Topic: ${topic}
Text:
${chunk}

Return JSON array with exactly 3 items.
MCQ schema: {"type":"mcq","question":"...","choices":[{"label":"A","text":"...","correct":false},...],"answer_explanation":"..."}
Short schema: {"type":"short","question":"...","answer":"...","answer_explanation":"..."}
Return ONLY valid JSON. No backticks, no markdown, no commentary.` }
]);


export const cardsSchema = z.array(
  z.object({
    front: z.string(),
    back: z.string(),
    hint: z.string().optional(),
    topic: z.string().optional(),
  })
);

export const cardsPrompt = (chunk, topic) => ([
  { role: "system", content: "You create simple, atomic flashcards for spaced repetition. Keep answers short; add a hint when helpful." },
  { role: "user", content:
`Topic: ${topic}
Text:
${chunk}

Return JSON array with 3-5 cards.
Card schema: {"front":"...","back":"...","hint":"(optional)","topic":"${topic}"}
Return ONLY valid JSON. No backticks, no markdown, no commentary.` }
]);


export const criticSchema = z.array(z.string());
export const criticPrompt = (quizzesJson, cardsJson) => ([
  { role: "system", content: "You are an accessibility/ADHD reviewer. Flag ambiguities, overly long items, double-negatives, or memory-overload. Return bullet warnings." },
  { role: "user", content:
`Audience: students with ADHD.
Quizzes:
${quizzesJson.slice(0, 6000)}

Flashcards:
${cardsJson.slice(0, 6000)}

Return JSON array of strings (warnings/suggestions).
Return ONLY valid JSON. No backticks, no markdown, no commentary.` }
]);


function messageToString(res) {
  if (!res) return "";
  // OpenAI ChatOpenAI returns an AIMessage with .content
  const c = res.content;
  if (typeof c === "string") return c;
  if (Array.isArray(c)) {
    // concatenate text parts
    return c.map((p) => (typeof p?.text === "string" ? p.text : "")).join("");
  }
  // last resort
  try { return String(c ?? ""); } catch { return ""; }
}

// strip ```json ... ``` or ``` ... ```
function stripCodeFences(s) {
  if (!s) return s;
  let out = s.trim();
  // ```json\n...\n```
  out = out.replace(/^```(?:json)?\s*/i, "");
  out = out.replace(/```$/i, "");
  return out.trim();
}

export async function parseStructured(model, messages, schema) {
  const res = await model.invoke(messages);
  let raw = messageToString(res);
  let cleaned = stripCodeFences(raw);

  // First, try plain JSON.parse -> Zod refine
  try {
    const parsed = JSON.parse(cleaned);
    return schema.parse(parsed);
  } catch (e) {
    // fall back to StructuredOutputParser on STRING, not on AIMessage
    const parser = StructuredOutputParser.fromZodSchema(schema);
    // parser.parse expects a string that looks like JSON
    return parser.parse(cleaned);
  }
}
