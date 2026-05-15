import { getRepositoryClient, throwIfError } from "@/repositories/base";
import type { ProjectListItem, WorkflowStepItem, WorkflowStepStatus } from "@/types/erp";

type ProjectRow = {
  id: string;
  status: "active" | "closed" | "archived";
  service_due_at: string | null;
  erp_orders: { order_code: string } | null;
  erp_clients: { name: string } | null;
  supervisor: { full_name: string } | null;
  erp_project_workflow_steps: { status: WorkflowStepStatus }[] | null;
};

export async function listProjects(filters?: { status?: "active" | "closed" | "archived" }) {
  const supabase = getRepositoryClient();
  let query = supabase
    .from("erp_projects")
    .select("id, status, service_due_at, erp_orders(order_code), erp_clients(name), supervisor:erp_profiles!erp_projects_supervisor_id_fkey(full_name), erp_project_workflow_steps(status)")
    .order("created_at", { ascending: false })
    .limit(100);

  if (filters?.status) query = query.eq("status", filters.status);
  const { data, error } = await query.returns<ProjectRow[]>();
  throwIfError(error);

  return (data ?? []).map((row): ProjectListItem => {
    const steps = row.erp_project_workflow_steps ?? [];
    return {
      id: row.id,
      orderCode: row.erp_orders?.order_code ?? "Pending",
      clientName: row.erp_clients?.name ?? "Unknown client",
      status: row.status,
      supervisorName: row.supervisor?.full_name ?? null,
      completedSteps: steps.filter((step) => step.status === "completed").length,
      totalSteps: steps.length,
      serviceDueAt: row.service_due_at
    };
  });
}

export async function createOrderProject(input: { inquiryId: string; clientId: string; orderCode: string; userId: string }) {
  const supabase = getRepositoryClient();
  const { data: order, error: orderError } = await supabase
    .from("erp_orders")
    .insert({
      inquiry_id: input.inquiryId,
      order_code: input.orderCode,
      confirmed_by: input.userId
    })
    .select("id")
    .single();
  throwIfError(orderError);
  if (!order) throw new Error("Order could not be created.");

  const { data: project, error: projectError } = await supabase
    .from("erp_projects")
    .insert({
      order_id: order.id,
      client_id: input.clientId,
      created_by: input.userId,
      updated_by: input.userId
    })
    .select("id")
    .single();
  throwIfError(projectError);
  if (!project) throw new Error("Project could not be created.");

  return { orderId: String(order.id), projectId: String(project.id) };
}

export async function initializeProjectWorkflow(projectId: string) {
  const supabase = getRepositoryClient();
  const { data: steps, error: stepsError } = await supabase
    .from("erp_workflow_steps")
    .select("id, erp_workflow_templates!inner(key)")
    .eq("erp_workflow_templates.key", "default_operations")
    .order("sort_order", { ascending: true })
    .returns<{ id: string }[]>();
  throwIfError(stepsError);

  const rows = (steps ?? []).map((step) => ({
    project_id: projectId,
    workflow_step_id: step.id
  }));

  if (rows.length === 0) return;
  const { error } = await supabase.from("erp_project_workflow_steps").insert(rows);
  throwIfError(error);
}

export async function listProjectWorkflow(projectId: string) {
  const supabase = getRepositoryClient();
  const { data, error } = await supabase
    .from("erp_project_workflow_steps")
    .select("id, status, notes, completed_at, due_date, is_required, blocked_reason, assignee:erp_profiles!erp_project_workflow_steps_assigned_to_fkey(full_name), erp_workflow_steps(key, name, sort_order)")
    .eq("project_id", projectId)
    .order("erp_workflow_steps(sort_order)", { ascending: true })
    .returns<
      {
        id: string;
        status: WorkflowStepStatus;
        notes: string | null;
        completed_at: string | null;
        due_date: string | null;
        is_required: boolean | null;
        blocked_reason: string | null;
        assignee: { full_name: string } | null;
        erp_workflow_steps: { key: string; name: string; sort_order: number } | null;
      }[]
    >();
  throwIfError(error);

  return (data ?? []).map(
    (row): WorkflowStepItem => ({
      id: row.id,
      key: row.erp_workflow_steps?.key ?? "step",
      name: row.erp_workflow_steps?.name ?? "Workflow step",
      sortOrder: row.erp_workflow_steps?.sort_order ?? 0,
      status: row.status,
      notes: row.notes,
      completedAt: row.completed_at,
      dueDate: row.due_date,
      isRequired: row.is_required ?? true,
      blockedReason: row.blocked_reason,
      assignedToName: row.assignee?.full_name ?? null
    })
  );
}

export async function updateWorkflowStep(input: { projectStepId: string; status: WorkflowStepStatus; notes?: string; dueDate?: string; blockedReason?: string; userId: string }) {
  const completedAt = input.status === "completed" ? new Date().toISOString() : null;
  const supabase = getRepositoryClient();
  const { error } = await supabase
    .from("erp_project_workflow_steps")
    .update({
      status: input.status,
      notes: input.notes || null,
      due_date: input.dueDate || null,
      blocked_reason: input.status === "blocked" ? input.blockedReason || input.notes || "Blocked" : null,
      completed_at: completedAt,
      completed_by: input.status === "completed" ? input.userId : null,
      updated_at: new Date().toISOString()
    })
    .eq("id", input.projectStepId);
  throwIfError(error);
}

export async function assignProjectSupervisor(input: { projectId: string; supervisorId: string; assignedBy: string }) {
  const supabase = getRepositoryClient();
  const { error } = await supabase
    .from("erp_projects")
    .update({ supervisor_id: input.supervisorId, updated_by: input.assignedBy, updated_at: new Date().toISOString() })
    .eq("id", input.projectId);
  throwIfError(error);

  const { error: assignmentError } = await supabase.from("erp_assignments").insert({
    owner_type: "project",
    owner_id: input.projectId,
    assigned_to: input.supervisorId,
    assigned_by: input.assignedBy,
    role_context: "supervisor"
  });
  throwIfError(assignmentError);
}

export async function assertProjectCanClose(projectId: string) {
  const steps = await listProjectWorkflow(projectId);
  const incompleteRequired = steps.filter((step) => step.isRequired && step.key !== "job_closed" && step.status !== "completed" && step.status !== "skipped");
  if (incompleteRequired.length > 0) {
    throw new Error(`Complete or skip required steps before closing: ${incompleteRequired.map((step) => step.name).join(", ")}`);
  }
}

export async function closeProject(projectId: string, userId: string) {
  const dueDate = new Date();
  dueDate.setMonth(dueDate.getMonth() + 6);

  const supabase = getRepositoryClient();
  const { error } = await supabase
    .from("erp_projects")
    .update({
      status: "closed",
      closed_at: new Date().toISOString(),
      archived_at: new Date().toISOString(),
      service_due_at: dueDate.toISOString().slice(0, 10),
      updated_by: userId,
      updated_at: new Date().toISOString()
    })
    .eq("id", projectId);
  throwIfError(error);
}

export async function restoreProject(projectId: string, userId: string) {
  const supabase = getRepositoryClient();
  const { error } = await supabase
    .from("erp_projects")
    .update({
      status: "active",
      archived_at: null,
      updated_by: userId,
      updated_at: new Date().toISOString()
    })
    .eq("id", projectId);
  throwIfError(error);
}

export async function getLatestOrderCode() {
  const supabase = getRepositoryClient();
  const { data, error } = await supabase
    .from("erp_orders")
    .select("order_code")
    .order("order_code", { ascending: false })
    .limit(1)
    .maybeSingle();
  throwIfError(error);
  return (data as { order_code: string } | null)?.order_code ?? null;
}
