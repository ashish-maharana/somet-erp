import { z } from "zod";

export const serviceRequestSchema = z.object({
  projectId: z.string().uuid().optional().or(z.literal("")),
  clientNameManual: z.string().optional(),
  issueDescription: z.string().min(3, "Issue description is required"),
  urgency: z.enum(["normal", "urgent", "emergency"]),
  scheduledAt: z.string().optional()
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
