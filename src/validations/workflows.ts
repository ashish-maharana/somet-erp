import { z } from "zod";

export const workflowStepSchema = z.object({
  projectId: z.string().uuid(),
  projectStepId: z.string().uuid(),
  status: z.enum(["pending", "in_progress", "completed", "blocked", "skipped"]),
  notes: z.string().optional(),
  dueDate: z.string().optional(),
  blockedReason: z.string().optional(),
  isClosingStep: z.coerce.boolean().optional()
});

export const assignSupervisorSchema = z.object({
  projectId: z.string().uuid(),
  supervisorId: z.string().uuid()
});
