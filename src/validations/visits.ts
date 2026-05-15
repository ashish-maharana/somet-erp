import { z } from "zod";

export const siteVisitSchema = z.object({
  projectId: z.string().uuid(),
  supervisorId: z.string().uuid().optional().or(z.literal("")),
  visitDate: z.string().min(1, "Visit date is required"),
  visitTime: z.string().optional(),
  visitType: z.enum(["planned", "unplanned"]),
  activities: z.string().optional(),
  notes: z.string().optional()
});

export const updateSiteVisitSchema = siteVisitSchema.omit({ projectId: true, supervisorId: true }).extend({
  visitId: z.string().uuid()
});
