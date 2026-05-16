import { z } from "zod";

function isValidActivitiesPayload(value: string | undefined) {
  if (!value) return true;
  const raw = value.trim();
  if (!raw) return true;
  if (!raw.startsWith("[")) return true; // legacy comma payload accepted for rollout compatibility
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.every((item) => typeof item === "string");
  } catch {
    return false;
  }
}

export const siteVisitSchema = z.object({
  projectId: z.string().uuid(),
  supervisorId: z.string().uuid().optional().or(z.literal("")),
  visitDate: z.string().min(1, "Visit date is required"),
  visitTime: z.string().optional(),
  visitType: z.enum(["planned", "unplanned"]),
  activities: z.string().optional().refine(isValidActivitiesPayload, "Invalid activities payload"),
  notes: z.string().optional()
});

export const updateSiteVisitSchema = siteVisitSchema.omit({ projectId: true, supervisorId: true }).extend({
  visitId: z.string().uuid()
});
