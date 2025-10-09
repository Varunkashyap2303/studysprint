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
Short schema: {"type":"short","question":"...","answer":"...","answer_explanation":"..."}` }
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
Card schema: {"front":"...","back":"...","hint":"(optional)","topic":"${topic}"}` }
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

Return JSON array of strings (warnings/suggestions).` }
]);

export async function parseStructured(model, messages, schema) {
  const parser = StructuredOutputParser.fromZodSchema(schema);
  const res = await model.invoke(messages);
  const raw =
    (Array.isArray(res.content) && res.content[0] && res.content[0].text) ||
    (typeof res.content === "string" ? res.content : "");
  try {
    return schema.parse(JSON.parse(raw));
  } catch {
    return parser.parse(res);
  }
}
