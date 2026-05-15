import { getRepositoryClient, throwIfError } from "@/repositories/base";
import type { DashboardSummary } from "@/types/erp";

export type DashboardQueue = {
  overdueInquiries: { id: string; clientName: string; commitmentDate: string | null }[];
  blockedSteps: { projectId: string; stepName: string; reason: string | null }[];
  dueService: { projectId: string; clientName: string; serviceDueAt: string | null }[];
  unassignedProjects: { projectId: string; clientName: string }[];
};

export async function getDashboardSummary(): Promise<DashboardSummary> {
  const supabase = getRepositoryClient();
  const today = new Date().toISOString().slice(0, 10);

  const [projects, inquiries, overdue, serviceDue] = await Promise.all([
    supabase.from("erp_projects").select("id", { count: "exact", head: true }).eq("status", "active"),
    supabase.from("erp_inquiries").select("id", { count: "exact", head: true }).in("stage", ["new_inquiry", "drawing_stage", "quotation_stage"]),
    supabase.from("erp_inquiries").select("id", { count: "exact", head: true }).lt("commitment_date", today).in("stage", ["new_inquiry", "drawing_stage", "quotation_stage"]),
    supabase.from("erp_projects").select("id", { count: "exact", head: true }).not("service_due_at", "is", null).lte("service_due_at", today)
  ]);

  [projects.error, inquiries.error, overdue.error, serviceDue.error].forEach(throwIfError);

  return {
    activeProjects: projects.count ?? 0,
    openInquiries: inquiries.count ?? 0,
    overdueCommitments: overdue.count ?? 0,
    serviceDue: serviceDue.count ?? 0
  };
}

export async function getDashboardQueues(): Promise<DashboardQueue> {
  const supabase = getRepositoryClient();
  const today = new Date().toISOString().slice(0, 10);
  const [overdue, blocked, serviceDue, unassigned] = await Promise.all([
    supabase.from("erp_inquiries").select("id, commitment_date, erp_clients(name)").lt("commitment_date", today).in("stage", ["new_inquiry", "drawing_stage", "quotation_stage"]).limit(10),
    supabase.from("erp_project_workflow_steps").select("project_id, blocked_reason, erp_workflow_steps(name)").eq("status", "blocked").limit(10),
    supabase.from("erp_projects").select("id, service_due_at, erp_clients(name)").lte("service_due_at", today).eq("status", "closed").limit(10),
    supabase.from("erp_projects").select("id, erp_clients(name)").is("supervisor_id", null).eq("status", "active").limit(10)
  ]);
  [overdue.error, blocked.error, serviceDue.error, unassigned.error].forEach(throwIfError);

  const overdueRows = (overdue.data ?? []) as { id: string; commitment_date: string | null; erp_clients: { name: string } | null }[];
  const blockedRows = (blocked.data ?? []) as { project_id: string; blocked_reason: string | null; erp_workflow_steps: { name: string } | null }[];
  const serviceRows = (serviceDue.data ?? []) as { id: string; service_due_at: string | null; erp_clients: { name: string } | null }[];
  const unassignedRows = (unassigned.data ?? []) as { id: string; erp_clients: { name: string } | null }[];

  return {
    overdueInquiries: overdueRows.map((row) => ({ id: row.id, clientName: row.erp_clients?.name ?? "Unknown client", commitmentDate: row.commitment_date })),
    blockedSteps: blockedRows.map((row) => ({ projectId: row.project_id, stepName: row.erp_workflow_steps?.name ?? "Workflow step", reason: row.blocked_reason })),
    dueService: serviceRows.map((row) => ({ projectId: row.id, clientName: row.erp_clients?.name ?? "Unknown client", serviceDueAt: row.service_due_at })),
    unassignedProjects: unassignedRows.map((row) => ({ projectId: row.id, clientName: row.erp_clients?.name ?? "Unknown client" }))
  };
}
