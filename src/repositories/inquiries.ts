import { getRepositoryClient, throwIfError } from "@/repositories/base";
import { toPageResult, type PageResult } from "@/lib/pagination";
import type { FollowupItem, InquiryDetail, InquiryListItem, InquiryStage } from "@/types/erp";

type InquiryRow = {
  id: string;
  product_interest: string | null;
  source: string | null;
  stage: InquiryStage;
  commitment_date: string | null;
  created_at: string;
  erp_clients: { name: string; phone: string | null; location: string | null } | null;
};

function escapeForIlike(term: string) {
  return term.replace(/[%_,]/g, (char) => `\\${char}`);
}

function applyInquiryFilters<T extends { eq: (column: string, value: string) => T; or: (filters: string, options?: { foreignTable?: string }) => T }>(
  query: T,
  filters?: { stage?: InquiryStage; search?: string }
) {
  let next = query;

  if (filters?.stage) next = next.eq("stage", filters.stage);

  const term = filters?.search?.trim();
  if (!term) return next;

  const escapedTerm = escapeForIlike(term);
  const like = `%${escapedTerm}%`;
  next = next.or(`product_interest.ilike.${like},source.ilike.${like}`);
  next = next.or(`name.ilike.${like},phone.ilike.${like},location.ilike.${like}`, { foreignTable: "erp_clients" });
  return next;
}

export type CreateInquiryInput = {
  clientName: string;
  phone?: string;
  location?: string;
  productInterest?: string;
  source?: string;
  architectName?: string;
  pmcName?: string;
  notes?: string;
  commitmentDate?: string;
  createdBy: string;
};

export type UpdateInquiryInput = Omit<CreateInquiryInput, "createdBy" | "clientName"> & {
  inquiryId: string;
  clientName: string;
  quotationStatus?: string;
  updatedBy: string;
};

export async function listInquiries(filters?: { stage?: InquiryStage; search?: string }) {
  const supabase = getRepositoryClient();
  let query = supabase
    .from("erp_inquiries")
    .select("id, product_interest, source, stage, commitment_date, created_at, erp_clients(name, phone, location)")
    .order("created_at", { ascending: false })
    .limit(100);

  query = applyInquiryFilters(query, filters);

  const { data, error } = await query.returns<InquiryRow[]>();
  throwIfError(error);
  return (data ?? []).map(mapInquiry);
}

export async function createInquiry(input: CreateInquiryInput) {
  const supabase = getRepositoryClient();
  const { data: client, error: clientError } = await supabase
    .from("erp_clients")
    .insert({
      name: input.clientName,
      phone: input.phone || null,
      location: input.location || null,
      created_by: input.createdBy,
      updated_by: input.createdBy
    })
    .select("id")
    .single();
  throwIfError(clientError);
  if (!client) throw new Error("Client could not be created.");

  const { data: inquiry, error } = await supabase
    .from("erp_inquiries")
    .insert({
      client_id: client.id,
      product_interest: input.productInterest || null,
      source: input.source || null,
      architect_name: input.architectName || null,
      pmc_name: input.pmcName || null,
      notes: input.notes || null,
      commitment_date: input.commitmentDate || null,
      created_by: input.createdBy,
      updated_by: input.createdBy
    })
    .select("id")
    .single();
  throwIfError(error);
  if (!inquiry) throw new Error("Inquiry could not be created.");
  return inquiry as { id: string };
}

export async function getInquiryDetail(inquiryId: string) {
  const supabase = getRepositoryClient();
  const { data: rawData, error } = await supabase
    .from("erp_inquiries")
    .select("id, product_interest, source, stage, commitment_date, created_at, notes, architect_name, pmc_name, quotation_status, erp_clients(id, name, phone, location)")
    .eq("id", inquiryId)
    .single();
  throwIfError(error);
  const data = rawData as {
    id: string;
    product_interest: string | null;
    source: string | null;
    stage: InquiryStage;
    commitment_date: string | null;
    created_at: string;
    notes: string | null;
    architect_name: string | null;
    pmc_name: string | null;
    quotation_status: string | null;
    erp_clients: { id: string; name: string; phone: string | null; location: string | null } | null;
  } | null;
  if (!data) throw new Error("Inquiry not found.");

  return {
    ...mapInquiry({
      id: data.id,
      product_interest: data.product_interest,
      source: data.source,
      stage: data.stage,
      commitment_date: data.commitment_date,
      created_at: data.created_at,
      erp_clients: data.erp_clients
    }),
    notes: data.notes,
    architectName: data.architect_name,
    pmcName: data.pmc_name,
    quotationStatus: data.quotation_status
  } satisfies InquiryDetail;
}

export async function updateInquiry(input: UpdateInquiryInput) {
  const supabase = getRepositoryClient();
  const { data: inquiry, error: inquiryError } = await supabase
    .from("erp_inquiries")
    .select("client_id")
    .eq("id", input.inquiryId)
    .single()
    .returns<{ client_id: string } | null>();
  throwIfError(inquiryError);
  if (!inquiry) throw new Error("Inquiry not found.");

  const { error: clientError } = await supabase
    .from("erp_clients")
    .update({
      name: input.clientName,
      phone: input.phone || null,
      location: input.location || null,
      updated_by: input.updatedBy,
      updated_at: new Date().toISOString()
    })
    .eq("id", inquiry.client_id);
  throwIfError(clientError);

  const { error } = await supabase
    .from("erp_inquiries")
    .update({
      product_interest: input.productInterest || null,
      source: input.source || null,
      architect_name: input.architectName || null,
      pmc_name: input.pmcName || null,
      notes: input.notes || null,
      quotation_status: input.quotationStatus || null,
      commitment_date: input.commitmentDate || null,
      updated_by: input.updatedBy,
      updated_at: new Date().toISOString()
    })
    .eq("id", input.inquiryId);
  throwIfError(error);
}

export async function createFollowup(input: { inquiryId: string; type: string; notes: string; dueAt?: string; userId: string }) {
  const supabase = getRepositoryClient();
  const { data, error } = await supabase
    .from("erp_followups")
    .insert({
      inquiry_id: input.inquiryId,
      type: input.type,
      notes: input.notes,
      due_at: input.dueAt || null,
      created_by: input.userId
    })
    .select("id")
    .single();
  throwIfError(error);
  return data as { id: string };
}

export async function completeFollowup(input: { followupId: string; inquiryId: string; userId: string }) {
  const supabase = getRepositoryClient();
  const { error } = await supabase.from("erp_followups").update({ completed_at: new Date().toISOString() }).eq("id", input.followupId).eq("inquiry_id", input.inquiryId);
  throwIfError(error);
}

export async function listFollowups(inquiryId: string) {
  const supabase = getRepositoryClient();
  const { data, error } = await supabase
    .from("erp_followups")
    .select("id, type, notes, due_at, completed_at, created_at, actor:erp_profiles!erp_followups_created_by_fkey(full_name)")
    .eq("inquiry_id", inquiryId)
    .order("created_at", { ascending: false })
    .returns<
      {
        id: string;
        type: string;
        notes: string;
        due_at: string | null;
        completed_at: string | null;
        created_at: string;
        actor: { full_name: string } | null;
      }[]
    >();
  throwIfError(error);
  return (data ?? []).map(
    (row): FollowupItem => ({
      id: row.id,
      type: row.type,
      notes: row.notes,
      dueAt: row.due_at,
      completedAt: row.completed_at,
      createdAt: row.created_at,
      actorName: row.actor?.full_name ?? null
    })
  );
}

export async function updateInquiryStage(inquiryId: string, stage: InquiryStage, userId: string) {
  const supabase = getRepositoryClient();
  const { data: current, error: currentError } = await supabase
    .from("erp_inquiries")
    .select("stage")
    .eq("id", inquiryId)
    .single()
    .returns<{ stage: InquiryStage } | null>();
  throwIfError(currentError);
  if (!current) throw new Error("Inquiry not found.");
  if (current.stage === stage) return;

  const { error } = await supabase
    .from("erp_inquiries")
    .update({ stage, updated_by: userId, updated_at: new Date().toISOString() })
    .eq("id", inquiryId);
  throwIfError(error);
}

export async function listInquiriesPage(params: { page: number; pageSize: number; stage?: InquiryStage; search?: string }): Promise<PageResult<InquiryListItem>> {
  const supabase = getRepositoryClient();
  const from = (params.page - 1) * params.pageSize;
  const to = from + params.pageSize - 1;

  let query = supabase
    .from("erp_inquiries")
    .select("id, product_interest, source, stage, commitment_date, created_at, erp_clients(name, phone, location)", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, to);

  query = applyInquiryFilters(query, { stage: params.stage, search: params.search });

  const { data, error, count } = await query.returns<InquiryRow[]>();
  throwIfError(error);
  const items = (data ?? []).map(mapInquiry);
  return toPageResult(items, params.page, params.pageSize, count ?? 0);
}

export async function getInquiryForOrder(inquiryId: string) {
  const supabase = getRepositoryClient();
  const { data, error } = await supabase
    .from("erp_inquiries")
    .select("id, client_id, stage")
    .eq("id", inquiryId)
    .single();
  throwIfError(error);
  if (!data) throw new Error("Inquiry not found.");

  const { count, error: countError } = await supabase
    .from("erp_orders")
    .select("id", { count: "exact", head: true })
    .eq("inquiry_id", inquiryId);
  throwIfError(countError);

  return {
    ...(data as { id: string; client_id: string; stage: InquiryStage }),
    hasOrder: Boolean((count ?? 0) > 0)
  };
}

function mapInquiry(row: InquiryRow): InquiryListItem {
  return {
    id: row.id,
    clientName: row.erp_clients?.name ?? "Unknown client",
    phone: row.erp_clients?.phone ?? null,
    location: row.erp_clients?.location ?? null,
    productInterest: row.product_interest,
    source: row.source,
    stage: row.stage,
    commitmentDate: row.commitment_date,
    createdAt: row.created_at
  };
}
