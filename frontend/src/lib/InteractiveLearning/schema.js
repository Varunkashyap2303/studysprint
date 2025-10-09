import { z } from "zod";

export const QuizChoiceSchema = z.object({
  label: z.string(),
  text: z.string(),
  correct: z.boolean(),
});

export const MCQSchema = z.object({
  type: z.literal("mcq"),
  question: z.string(),
  choices: z.array(QuizChoiceSchema).min(2),
  answer_explanation: z.string().optional(),
  topic: z.string().optional(),
  source_span: z.tuple([z.number(), z.number()]).optional(),
});

export const ShortSchema = z.object({
  type: z.literal("short"),
  question: z.string(),
  answer: z.string(),
  answer_explanation: z.string().optional(),
  topic: z.string().optional(),
  source_span: z.tuple([z.number(), z.number()]).optional(),
});

export const QuizItemSchema = z.discriminatedUnion("type", [MCQSchema, ShortSchema]);

export const FlashcardSchema = z.object({
  front: z.string(),
  back: z.string(),
  hint: z.string().optional(),
  topic: z.string().optional(),
  source_span: z.tuple([z.number(), z.number()]).optional(),
});

export const AgenticOutputSchema = z.object({
  meta: z.object({
    model: z.string().optional(),
    chunk_count: z.number(),
    tokens_est: z.number().optional(),
  }),
  quizzes: z.array(QuizItemSchema),
  flashcards: z.array(FlashcardSchema),
  warnings: z.array(z.string()).optional(),
});
