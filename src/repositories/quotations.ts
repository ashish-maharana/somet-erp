import { getRepositoryClient, throwIfError } from "@/repositories/base";
import type { QuotationItem, QuotationStatus } from "@/types/erp";

export function makeQuotationNumber(inquiryId: string, revision: number) {
  return `QT-${inquiryId.slice(0, 8).toUpperCase()}-R${revision}`;
}

export async function listQuotations(inquiryId: string) {
  const { data, error } = await getRepositoryClient()
    .from("erp_quotations")
    .select("id, inquiry_id, quotation_number, revision, amount, status, sent_at, approved_at, notes, created_at")
    .eq("inquiry_id", inquiryId)
    .order("revision", { ascending: false })
    .returns<
      {
        id: string;
        inquiry_id: string;
        quotation_number: string;
        revision: number;
        amount: number | null;
        status: QuotationStatus;
        sent_at: string | null;
        approved_at: string | null;
        notes: string | null;
        created_at: string;
      }[]
    >();
  throwIfError(error);
  return (data ?? []).map(
    (row): QuotationItem => ({
      id: row.id,
      inquiryId: row.inquiry_id,
      quotationNumber: row.quotation_number,
      revision: row.revision,
      amount: row.amount,
      status: row.status,
      sentAt: row.sent_at,
      approvedAt: row.approved_at,
      notes: row.notes,
      createdAt: row.created_at
    })
  );
}

export async function createQuotation(input: { inquiryId: string; amount?: number; status: QuotationStatus; sentAt?: string; notes?: string; userId: string }) {
  const existing = await listQuotations(input.inquiryId);
  const revision = existing.length > 0 ? Math.max(...existing.map((quotation) => quotation.revision)) + 1 : 1;
  const now = new Date().toISOString();
  const { data, error } = await getRepositoryClient()
    .from("erp_quotations")
    .insert({
      inquiry_id: input.inquiryId,
      quotation_number: makeQuotationNumber(input.inquiryId, revision),
      revision,
      amount: input.amount ?? null,
      status: input.status,
      sent_at: input.sentAt || (input.status === "sent" ? now : null),
      approved_at: input.status === "approved" ? now : null,
      notes: input.notes || null,
      created_by: input.userId,
      updated_by: input.userId
    })
    .select("id")
    .single();
  throwIfError(error);
  if (!data) throw new Error("Quotation could not be created.");
  return { id: String(data.id), revision };
}

export async function updateQuotationStatus(input: { quotationId: string; status: QuotationStatus; userId: string }) {
  const now = new Date().toISOString();
  const { error } = await getRepositoryClient()
    .from("erp_quotations")
    .update({
      status: input.status,
      sent_at: input.status === "sent" ? now : undefined,
      approved_at: input.status === "approved" ? now : undefined,
      updated_by: input.userId,
      updated_at: now
    })
    .eq("id", input.quotationId);
  throwIfError(error);
}
