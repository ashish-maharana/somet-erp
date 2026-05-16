import { getRepositoryClient, throwIfError } from "@/repositories/base";
import { toPageResult, type PageResult } from "@/lib/pagination";
import type { VisitType } from "@/types/erp";

export type SiteVisitItem = {
  id: string;
  projectId: string;
  orderCode: string;
  clientName: string;
  supervisorName: string | null;
  visitDate: string;
  visitTime: string | null;
  visitType: VisitType;
  activities: string[];
  notes: string | null;
};

export async function listSiteVisits() {
  const supabase = getRepositoryClient();
  const { data, error } = await supabase
    .from("erp_site_visits")
    .select("id, project_id, visit_date, visit_time, visit_type, activities, notes, supervisor:erp_profiles!erp_site_visits_supervisor_id_fkey(full_name), erp_projects(erp_orders(order_code), erp_clients(name))")
    .order("visit_date", { ascending: false })
    .limit(100)
    .returns<
      {
        id: string;
        project_id: string;
        visit_date: string;
        visit_time: string | null;
        visit_type: VisitType;
        activities: string[];
        notes: string | null;
        supervisor: { full_name: string } | null;
        erp_projects: { erp_orders: { order_code: string } | null; erp_clients: { name: string } | null } | null;
      }[]
    >();
  throwIfError(error);
  return (data ?? []).map(
    (row): SiteVisitItem => ({
      id: row.id,
      projectId: row.project_id,
      orderCode: row.erp_projects?.erp_orders?.order_code ?? "Project",
      clientName: row.erp_projects?.erp_clients?.name ?? "Unknown client",
      supervisorName: row.supervisor?.full_name ?? null,
      visitDate: row.visit_date,
      visitTime: row.visit_time,
      visitType: row.visit_type,
      activities: row.activities ?? [],
      notes: row.notes
    })
  );
}

export async function listSiteVisitsPage(params: { page: number; pageSize: number }): Promise<PageResult<SiteVisitItem>> {
  const supabase = getRepositoryClient();
  const from = (params.page - 1) * params.pageSize;
  const to = from + params.pageSize - 1;
  const { data, error, count } = await supabase
    .from("erp_site_visits")
    .select("id, project_id, visit_date, visit_time, visit_type, activities, notes, supervisor:erp_profiles!erp_site_visits_supervisor_id_fkey(full_name), erp_projects(erp_orders(order_code), erp_clients(name))", { count: "exact" })
    .order("visit_date", { ascending: false })
    .range(from, to)
    .returns<
      {
        id: string;
        project_id: string;
        visit_date: string;
        visit_time: string | null;
        visit_type: VisitType;
        activities: string[];
        notes: string | null;
        supervisor: { full_name: string } | null;
        erp_projects: { erp_orders: { order_code: string } | null; erp_clients: { name: string } | null } | null;
      }[]
    >();
  throwIfError(error);
  const items = (data ?? []).map(
    (row): SiteVisitItem => ({
      id: row.id,
      projectId: row.project_id,
      orderCode: row.erp_projects?.erp_orders?.order_code ?? "Project",
      clientName: row.erp_projects?.erp_clients?.name ?? "Unknown client",
      supervisorName: row.supervisor?.full_name ?? null,
      visitDate: row.visit_date,
      visitTime: row.visit_time,
      visitType: row.visit_type,
      activities: row.activities ?? [],
      notes: row.notes
    })
  );
  return toPageResult(items, params.page, params.pageSize, count ?? 0);
}

export async function createSiteVisit(input: {
  projectId: string;
  supervisorId?: string;
  visitDate: string;
  visitTime?: string;
  visitType: VisitType;
  activities?: string[];
  notes?: string;
  userId: string;
}) {
  const supabase = getRepositoryClient();
  const { data, error } = await supabase
    .from("erp_site_visits")
    .insert({
      project_id: input.projectId,
      supervisor_id: input.supervisorId || null,
      visit_date: input.visitDate,
      visit_time: input.visitTime || null,
      visit_type: input.visitType,
      activities: input.activities ?? [],
      notes: input.notes || null,
      created_by: input.userId
    })
    .select("id")
    .single();
  throwIfError(error);
  return data as { id: string };
}

export async function updateSiteVisit(input: {
  visitId: string;
  visitDate: string;
  visitTime?: string;
  visitType: VisitType;
  activities?: string[];
  notes?: string;
}) {
  const { error } = await getRepositoryClient()
    .from("erp_site_visits")
    .update({
      visit_date: input.visitDate,
      visit_time: input.visitTime || null,
      visit_type: input.visitType,
      activities: input.activities ?? [],
      notes: input.notes || null,
      updated_at: new Date().toISOString()
    })
    .eq("id", input.visitId);
  throwIfError(error);
}

export async function getSiteVisit(visitId: string) {
  const visits = await listSiteVisits();
  const visit = visits.find((item) => item.id === visitId);
  if (!visit) throw new Error("Site visit not found.");
  return visit;
}
