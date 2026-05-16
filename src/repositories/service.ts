import { getRepositoryClient, throwIfError } from "@/repositories/base";
import { toPageResult, type PageResult } from "@/lib/pagination";
import type { ServiceStatus, ServiceUrgency, ServiceVisitItem } from "@/types/erp";

const serviceTransitions: Record<ServiceStatus, ServiceStatus[]> = {
  open: ["assigned", "in_progress", "resolved", "closed"],
  assigned: ["in_progress", "resolved", "closed"],
  in_progress: ["resolved", "closed"],
  resolved: ["closed"],
  closed: []
};

export function canTransitionServiceStatus(current: ServiceStatus, next: ServiceStatus) {
  return current === next || serviceTransitions[current].includes(next);
}

export type ServiceRequestItem = {
  id: string;
  clientName: string;
  issueDescription: string;
  urgency: ServiceUrgency;
  status: ServiceStatus;
  scheduledAt: string | null;
  createdAt: string;
};

export type ClientOption = {
  id: string;
  name: string;
  phone: string | null;
  location: string | null;
};

export async function listServiceRequests() {
  const supabase = getRepositoryClient();
  const { data, error } = await supabase
    .from("erp_service_requests")
    .select("id, client_name_manual, issue_description, urgency, status, scheduled_at, created_at, erp_clients(name)")
    .order("created_at", { ascending: false })
    .limit(100)
    .returns<
      {
        id: string;
        client_name_manual: string | null;
        issue_description: string;
        urgency: ServiceUrgency;
        status: ServiceStatus;
        scheduled_at: string | null;
        created_at: string;
        erp_clients: { name: string } | null;
      }[]
    >();
  throwIfError(error);
  return (data ?? []).map(
    (row): ServiceRequestItem => ({
      id: row.id,
      clientName: row.erp_clients?.name ?? row.client_name_manual ?? "Manual client",
      issueDescription: row.issue_description,
      urgency: row.urgency,
      status: row.status,
      scheduledAt: row.scheduled_at,
      createdAt: row.created_at
    })
  );
}

export async function createServiceRequest(input: {
  projectId?: string;
  clientId?: string;
  clientNameManual?: string;
  issueDescription: string;
  urgency: ServiceUrgency;
  scheduledAt?: string;
  userId: string;
}) {
  const supabase = getRepositoryClient();
  const { data, error } = await supabase
    .from("erp_service_requests")
    .insert({
      project_id: input.projectId || null,
      client_id: input.clientId || null,
      client_name_manual: input.clientNameManual || null,
      issue_description: input.issueDescription,
      urgency: input.urgency,
      scheduled_at: input.scheduledAt || null,
      created_by: input.userId,
      updated_by: input.userId
    })
    .select("id")
    .single();
  throwIfError(error);
  return data as { id: string };
}

export async function listServiceRequestsPage(params: { page: number; pageSize: number }): Promise<PageResult<ServiceRequestItem>> {
  const supabase = getRepositoryClient();
  const from = (params.page - 1) * params.pageSize;
  const to = from + params.pageSize - 1;
  const { data, error, count } = await supabase
    .from("erp_service_requests")
    .select("id, client_name_manual, issue_description, urgency, status, scheduled_at, created_at, erp_clients(name)", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, to)
    .returns<
      {
        id: string;
        client_name_manual: string | null;
        issue_description: string;
        urgency: ServiceUrgency;
        status: ServiceStatus;
        scheduled_at: string | null;
        created_at: string;
        erp_clients: { name: string } | null;
      }[]
    >();
  throwIfError(error);
  const items = (data ?? []).map(
    (row): ServiceRequestItem => ({
      id: row.id,
      clientName: row.erp_clients?.name ?? row.client_name_manual ?? "Manual client",
      issueDescription: row.issue_description,
      urgency: row.urgency,
      status: row.status,
      scheduledAt: row.scheduled_at,
      createdAt: row.created_at
    })
  );
  return toPageResult(items, params.page, params.pageSize, count ?? 0);
}

export async function listClientOptions(limit = 200) {
  const supabase = getRepositoryClient();
  const { data, error } = await supabase
    .from("erp_clients")
    .select("id, name, phone, location")
    .order("name", { ascending: true })
    .limit(limit)
    .returns<
      {
        id: string;
        name: string;
        phone: string | null;
        location: string | null;
      }[]
    >();
  throwIfError(error);
  return (data ?? []).map(
    (row): ClientOption => ({
      id: row.id,
      name: row.name,
      phone: row.phone,
      location: row.location
    })
  );
}

export async function updateServiceStatus(input: { serviceRequestId: string; status: ServiceStatus; userId: string }) {
  const supabase = getRepositoryClient();
  const { data: current, error: currentError } = await supabase
    .from("erp_service_requests")
    .select("status")
    .eq("id", input.serviceRequestId)
    .single()
    .returns<{ status: ServiceStatus } | null>();
  throwIfError(currentError);
  if (!current) throw new Error("Service request not found.");
  if (current.status === input.status) return;
  if (!canTransitionServiceStatus(current.status, input.status)) {
    throw new Error(`Invalid service status transition from ${current.status} to ${input.status}.`);
  }

  const now = new Date().toISOString();
  const { error } = await supabase
    .from("erp_service_requests")
    .update({
      status: input.status,
      resolved_at: input.status === "resolved" ? now : undefined,
      closed_at: input.status === "closed" ? now : undefined,
      updated_by: input.userId,
      updated_at: now
    })
    .eq("id", input.serviceRequestId);
  throwIfError(error);
}

export async function assignServiceRequest(input: { serviceRequestId: string; assignedTo: string; assignedBy: string }) {
  const supabase = getRepositoryClient();
  const { error } = await supabase
    .from("erp_service_requests")
    .update({ assigned_to: input.assignedTo, status: "assigned", updated_by: input.assignedBy, updated_at: new Date().toISOString() })
    .eq("id", input.serviceRequestId);
  throwIfError(error);

  const { error: assignmentError } = await supabase.from("erp_assignments").insert({
    owner_type: "service_request",
    owner_id: input.serviceRequestId,
    assigned_to: input.assignedTo,
    assigned_by: input.assignedBy,
    role_context: "service"
  });
  throwIfError(assignmentError);
}

export async function createServiceVisit(input: { serviceRequestId: string; assignedTo?: string; scheduledDate: string; notes?: string; userId: string }) {
  const { data, error } = await getRepositoryClient()
    .from("erp_service_visits")
    .insert({
      service_request_id: input.serviceRequestId,
      assigned_to: input.assignedTo || null,
      scheduled_date: input.scheduledDate,
      notes: input.notes || null,
      created_by: input.userId
    })
    .select("id")
    .single();
  throwIfError(error);
  if (!data) throw new Error("Service visit could not be created.");
  return { id: String(data.id) };
}

export async function completeServiceVisit(input: { serviceVisitId: string; serviceRequestId: string; userId: string }) {
  const now = new Date().toISOString();
  const supabase = getRepositoryClient();
  const { data: visit, error: visitError } = await supabase
    .from("erp_service_visits")
    .select("id, service_request_id, completed_at")
    .eq("id", input.serviceVisitId)
    .single()
    .returns<{ id: string; service_request_id: string; completed_at: string | null } | null>();
  throwIfError(visitError);
  if (!visit || visit.service_request_id !== input.serviceRequestId) {
    throw new Error("Service visit not found for this request.");
  }
  if (visit.completed_at) return;

  const { error } = await supabase.from("erp_service_visits").update({ completed_at: now }).eq("id", input.serviceVisitId);
  throwIfError(error);

  const dueDate = new Date();
  dueDate.setMonth(dueDate.getMonth() + 6);
  const { data: request } = await supabase.from("erp_service_requests").select("project_id").eq("id", input.serviceRequestId).single();
  if ((request as { project_id?: string } | null)?.project_id) {
    const { error: projectError } = await supabase
      .from("erp_projects")
      .update({ service_due_at: dueDate.toISOString().slice(0, 10), updated_by: input.userId, updated_at: now })
      .eq("id", (request as { project_id: string }).project_id);
    throwIfError(projectError);
  }
}

export async function listServiceVisits(serviceRequestId: string) {
  const { data, error } = await getRepositoryClient()
    .from("erp_service_visits")
    .select("id, scheduled_date, notes, completed_at, created_at, assignee:erp_profiles!erp_service_visits_assigned_to_fkey(full_name)")
    .eq("service_request_id", serviceRequestId)
    .order("scheduled_date", { ascending: false })
    .returns<
      {
        id: string;
        scheduled_date: string;
        notes: string | null;
        completed_at: string | null;
        created_at: string;
        assignee: { full_name: string } | null;
      }[]
    >();
  throwIfError(error);
  return (data ?? []).map(
    (row): ServiceVisitItem => ({
      id: row.id,
      assignedToName: row.assignee?.full_name ?? null,
      scheduledDate: row.scheduled_date,
      notes: row.notes,
      completedAt: row.completed_at,
      createdAt: row.created_at
    })
  );
}

export async function getServiceRequest(serviceRequestId: string) {
  const supabase = getRepositoryClient();
  const { data: rawData, error } = await supabase
    .from("erp_service_requests")
    .select("id, client_name_manual, issue_description, urgency, status, scheduled_at, created_at, erp_clients(name)")
    .eq("id", serviceRequestId)
    .single();
  throwIfError(error);
  const data = rawData as {
    id: string;
    client_name_manual: string | null;
    issue_description: string;
    urgency: ServiceUrgency;
    status: ServiceStatus;
    scheduled_at: string | null;
    created_at: string;
    erp_clients: { name: string } | null;
  } | null;
  if (!data) throw new Error("Service request not found.");
  return {
    id: data.id,
    clientName: data.erp_clients?.name ?? data.client_name_manual ?? "Manual client",
    issueDescription: data.issue_description,
    urgency: data.urgency,
    status: data.status,
    scheduledAt: data.scheduled_at,
    createdAt: data.created_at
  } satisfies ServiceRequestItem;
}
