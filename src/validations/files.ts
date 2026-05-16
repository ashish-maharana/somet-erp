import { z } from "zod";

export const fileUploadSchema = z.object({
  ownerType: z.enum(["inquiry", "project", "site_visit", "service_request", "service_visit"]),
  ownerId: z.string().uuid(),
  label: z.string().optional(),
  labelPrefix: z.string().optional()
});
