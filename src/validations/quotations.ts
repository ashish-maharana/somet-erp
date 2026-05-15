import { z } from "zod";

export const createQuotationSchema = z.object({
  inquiryId: z.string().uuid(),
  amount: z.coerce.number().nonnegative().optional(),
  status: z.enum(["draft", "sent", "approved", "rejected", "expired"]),
  sentAt: z.string().optional(),
  notes: z.string().optional()
});

export const quotationStatusSchema = z.object({
  quotationId: z.string().uuid(),
  inquiryId: z.string().uuid(),
  status: z.enum(["draft", "sent", "approved", "rejected", "expired"])
});
