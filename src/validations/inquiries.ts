import { z } from "zod";

export const createInquirySchema = z.object({
  clientName: z.string().min(2, "Customer name is required"),
  phone: z.string().optional(),
  location: z.string().optional(),
  productInterest: z.string().optional(),
  source: z.string().optional(),
  architectName: z.string().optional(),
  pmcName: z.string().optional(),
  notes: z.string().optional(),
  commitmentDate: z.string().optional()
});

export const updateInquirySchema = createInquirySchema.extend({
  inquiryId: z.string().uuid(),
  quotationStatus: z.string().optional()
});

export const followupSchema = z.object({
  inquiryId: z.string().uuid(),
  type: z.string().min(1).default("general"),
  notes: z.string().min(2, "Follow-up notes are required"),
  dueAt: z.string().optional()
});

export const confirmOrderSchema = z.object({
  inquiryId: z.string().uuid()
});

export const inquiryStageSchema = z.object({
  inquiryId: z.string().uuid(),
  stage: z.enum(["new_inquiry", "drawing_stage", "quotation_stage", "order_confirmed", "lost", "archived"])
});

export const completeFollowupSchema = z.object({
  inquiryId: z.string().uuid(),
  followupId: z.string().uuid()
});
