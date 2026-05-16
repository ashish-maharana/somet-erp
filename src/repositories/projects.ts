import { getRepositoryClient, throwIfError } from "@/repositories/base";
import { toPageResult, type PageResult } from "@/lib/pagination";
import type { ProjectListItem, WorkflowStepItem, WorkflowStepStatus } from "@/types/erp";

type ProjectRow = {
  id: string;
  status: "active" | "closed" | "archived";
  service_due_at: string | null;
  erp_orders: { order_code: string } | null;
  erp_clients: { name: string } | null;
  supervisor: { full_name: string } | null;
};

export async function listProjects(filters?: { status?: "active" | "closed" | "archived" }) {
  const supabase = await getRepositoryClient();
  let query = supabase
    .from("erp_projects")
    .select("id, status, service_due_at, erp_orders(order_code), erp_clients(name), supervisor:erp_profiles!erp_projects_supervisor_id_fkey(full_name)")
    .order("created_at", { ascending: false })
    .limit(40);

  if (filters?.status) query = query.eq("status", filters.status);
  const { data, error } = await query.returns<ProjectRow[]>();
  throwIfError(error);

  const projectRows = data ?? [];
  const projectIds = projectRows.map((row) => row.id);
  const progressByProject = new Map<string, { completed: number; total: number }>();

  if (projectIds.length > 0) {
    const { data: steps, error: stepsError } = await supabase
      .from("erp_project_workflow_steps")
      .select("project_id, status")
      .in("project_id", projectIds)
      .returns<{ project_id: string; status: WorkflowStepStatus }[]>();
    throwIfError(stepsError);

    (steps ?? []).forEach((step) => {
      const current = progressByProject.get(step.project_id) ?? { completed: 0, total: 0 };
      current.total += 1;
      if (step.status === "completed") current.completed += 1;
      progressByProject.set(step.project_id, current);
    });
  }

  return projectRows.map((row): ProjectListItem => {
    const progress = progressByProject.get(row.id) ?? { completed: 0, total: 0 };
    return {
      id: row.id,
      orderCode: row.erp_orders?.order_code ?? "Pending",
      clientName: row.erp_clients?.name ?? "Unknown client",
      status: row.status,
      supervisorName: row.supervisor?.full_name ?? null,
      completedSteps: progress.completed,
      totalSteps: progress.total,
      serviceDueAt: row.service_due_at
    };
  });
}

export async function listProjectsPage(params: { page: number; pageSize: number; status?: "active" | "closed" | "archived" }): Promise<PageResult<ProjectListItem>> {
  const supabase = await getRepositoryClient();
  const from = (params.page - 1) * params.pageSize;
  const to = from + params.pageSize - 1;
  let query = supabase
    .from("erp_projects")
    .select("id, status, service_due_at, erp_orders(order_code), erp_clients(name), supervisor:erp_profiles!erp_projects_supervisor_id_fkey(full_name)", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, to);

  if (params.status) query = query.eq("status", params.status);
  const { data, error, count } = await query.returns<ProjectRow[]>();
  throwIfError(error);

  const projectRows = data ?? [];
  const projectIds = projectRows.map((row) => row.id);
  const progressByProject = new Map<string, { completed: number; total: number }>();

  if (projectIds.length > 0) {
    const { data: steps, error: stepsError } = await supabase
      .from("erp_project_workflow_steps")
      .select("project_id, status")
      .in("project_id", projectIds)
      .returns<{ project_id: string; status: WorkflowStepStatus }[]>();
    throwIfError(stepsError);

    (steps ?? []).forEach((step) => {
      const current = progressByProject.get(step.project_id) ?? { completed: 0, total: 0 };
      current.total += 1;
      if (step.status === "completed") current.completed += 1;
      progressByProject.set(step.project_id, current);
    });
  }

  const items = projectRows.map((row): ProjectListItem => {
    const progress = progressByProject.get(row.id) ?? { completed: 0, total: 0 };
    return {
      id: row.id,
      orderCode: row.erp_orders?.order_code ?? "Pending",
      clientName: row.erp_clients?.name ?? "Unknown client",
      status: row.status,
      supervisorName: row.supervisor?.full_name ?? null,
      completedSteps: progress.completed,
      totalSteps: progress.total,
      serviceDueAt: row.service_due_at
    };
  });

  return toPageResult(items, params.page, params.pageSize, count ?? 0);
}

export async function createOrderProject(input: { inquiryId: string; clientId: string; orderCode: string; userId: string }) {
  const supabase = await getRepositoryClient();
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

export async function confirmInquiryOrderAtomic(input: { inquiryId: string; userId: string }) {
  const supabase = await getRepositoryClient();
  const { data, error } = await (supabase as unknown as {
    rpc: (fn: string, params: Record<string, unknown>) => Promise<{ data: unknown; error: unknown }>;
  }).rpc("erp_confirm_inquiry_order", {
    p_inquiry_id: input.inquiryId,
    p_user_id: input.userId
  });
  throwIfError(error);

  const row = (data as { order_code: string; project_id: string }[] | null)?.[0];
  if (!row) throw new Error("Order confirmation failed.");
  return { orderCode: row.order_code, projectId: row.project_id };
}

export async function initializeProjectWorkflow(projectId: string) {
  const supabase = await getRepositoryClient();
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
  const supabase = await getRepositoryClient();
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
  const supabase = await getRepositoryClient();
  const { data: current, error: currentError } = await supabase
    .from("erp_project_workflow_steps")
    .select("status, completed_at, completed_by")
    .eq("id", input.projectStepId)
    .single()
    .returns<{ status: WorkflowStepStatus; completed_at: string | null; completed_by: string | null } | null>();
  throwIfError(currentError);
  if (!current) throw new Error("Workflow step not found.");

  const now = new Date().toISOString();
  const statusChanged = current.status !== input.status;
  const movedToCompleted = statusChanged && input.status === "completed";
  const movedAwayFromCompleted = statusChanged && current.status === "completed" && input.status !== "completed";

  const { error } = await supabase
    .from("erp_project_workflow_steps")
    .update({
      status: input.status,
      notes: input.notes || null,
      due_date: input.dueDate || null,
      blocked_reason: input.status === "blocked" ? input.blockedReason || input.notes || "Blocked" : null,
      completed_at: movedToCompleted ? now : movedAwayFromCompleted ? null : current.completed_at,
      completed_by: movedToCompleted ? input.userId : movedAwayFromCompleted ? null : current.completed_by,
      updated_at: now
    })
    .eq("id", input.projectStepId);
  throwIfError(error);
}

export async function getProjectWorkflowStep(projectStepId: string) {
  const supabase = await getRepositoryClient();
  const { data, error } = await supabase
    .from("erp_project_workflow_steps")
    .select("id, status, project_id")
    .eq("id", projectStepId)
    .single()
    .returns<{ id: string; status: WorkflowStepStatus; project_id: string } | null>();
  throwIfError(error);
  if (!data) throw new Error("Workflow step not found.");
  return data;
}

export async function assignProjectSupervisor(input: { projectId: string; supervisorId: string; assignedBy: string }) {
  const supabase = await getRepositoryClient();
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

  const supabase = await getRepositoryClient();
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
  const supabase = await getRepositoryClient();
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
  const supabase = await getRepositoryClient();
  const { data, error } = await supabase
    .from("erp_orders")
    .select("order_code")
    .order("order_code", { ascending: false })
    .limit(1)
    .maybeSingle();
  throwIfError(error);
  return (data as { order_code: string } | null)?.order_code ?? null;
}

