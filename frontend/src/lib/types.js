import { z } from "zod";

export const TaskSchema = z.object({
  id: z.string(), // e.g., "T-001"
  title: z.string(),
  rationale: z.string(),
  acceptance_criteria: z.array(z.string()),
  estimated_minutes: z.number().int().nonnegative().default(0),
  confidence: z.number().min(0).max(1).default(0.7),
  dependencies: z.array(z.string()).default([]),

  // Was .optional(); make it required-but-nullable
  category: z.enum(["research","writing","analysis","implementation","review","admin"]).nullable(),

  // Was .optional(); required-but-nullable
  risk_notes: z.string().nullable(),

  // Was .optional(); make it always present (empty array if none)
  artifacts: z.array(z.string()).default([])
});

export const PlanSchema = z.object({
  assignment_title: z.string(),
  high_level_objectives: z.array(z.string()),
  assumed_constraints: z.array(z.string()).default([]),
  tasks: z.array(TaskSchema).min(6).max(40),
  critical_path: z.array(z.string()),

  // Was .optional(); required-but-nullable
  suggested_timeline: z.array(z.object({
    task_id: z.string(),
    start: z.string(),
    end: z.string()
  })).nullable(),

  notes_for_student: z.array(z.string()).default([])
});
