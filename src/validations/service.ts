import { z } from "zod";

export const serviceRequestSchema = z.object({
  projectId: z.string().uuid().optional().or(z.literal("")),
  clientId: z.string().uuid().optional().or(z.literal("")),
  clientNameManual: z.string().optional(),
  issueDescription: z.string().min(3, "Issue description is required"),
  urgency: z.enum(["normal", "urgent", "emergency"]),
  scheduledAt: z.string().optional()
}).superRefine((value, ctx) => {
  const hasProject = Boolean(value.projectId && value.projectId.trim());
  const hasClient = Boolean(value.clientId && value.clientId.trim());
  const hasManual = Boolean(value.clientNameManual && value.clientNameManual.trim());
  if (!hasProject && !hasClient && !hasManual) {
    ctx.addIssue({
      code: "custom",
      path: ["clientNameManual"],
      message: "Select a project/client or enter manual client name."
    });
  }
});

export const serviceStatusSchema = z.object({
  serviceRequestId: z.string().uuid(),
  status: z.enum(["open", "assigned", "in_progress", "resolved", "closed"])
});

export const serviceVisitSchema = z.object({
  serviceRequestId: z.string().uuid(),
  assignedTo: z.string().uuid().optional().or(z.literal("")),
  scheduledDate: z.string().min(1, "Scheduled date is required"),
  notes: z.string().optional()
});

export const completeServiceVisitSchema = z.object({
  serviceRequestId: z.string().uuid(),
  serviceVisitId: z.string().uuid()
});

export const assignServiceSchema = z.object({
  serviceRequestId: z.string().uuid(),
  assignedTo: z.string().uuid()
});
