import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/repositories/projects", () => ({
  updateWorkflowStep: vi.fn(),
  closeProject: vi.fn(),
  assertProjectCanClose: vi.fn(),
  getProjectWorkflowStep: vi.fn()
}));

vi.mock("@/repositories/activity", () => ({
  writeActivity: vi.fn()
}));

describe("changeWorkflowStep", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("closes the project when the closing step is completed", async () => {
    const projects = await import("@/repositories/projects");
    const { changeWorkflowStep } = await import("./workflows");
    vi.mocked(projects.getProjectWorkflowStep).mockResolvedValue({
      id: "step-1",
      project_id: "project-1",
      status: "in_progress"
    });

    await changeWorkflowStep({
      projectId: "project-1",
      projectStepId: "step-1",
      status: "completed",
      userId: "user-1",
      isClosingStep: true
    });

    expect(projects.updateWorkflowStep).toHaveBeenCalled();
    expect(projects.assertProjectCanClose).toHaveBeenCalledWith("project-1");
    expect(projects.closeProject).toHaveBeenCalledWith("project-1", "user-1");
  });

  it("rejects invalid status transitions", async () => {
    const projects = await import("@/repositories/projects");
    const { changeWorkflowStep } = await import("./workflows");
    vi.mocked(projects.getProjectWorkflowStep).mockResolvedValue({
      id: "step-1",
      project_id: "project-1",
      status: "completed"
    });

    await expect(
      changeWorkflowStep({
        projectId: "project-1",
        projectStepId: "step-1",
        status: "in_progress",
        userId: "user-1"
      })
    ).rejects.toThrow("Invalid workflow transition");
  });

  it("persists non-status edits when status is unchanged", async () => {
    const projects = await import("@/repositories/projects");
    const activity = await import("@/repositories/activity");
    const { changeWorkflowStep } = await import("./workflows");
    vi.mocked(projects.getProjectWorkflowStep).mockResolvedValue({
      id: "step-1",
      project_id: "project-1",
      status: "blocked"
    });

    await changeWorkflowStep({
      projectId: "project-1",
      projectStepId: "step-1",
      status: "blocked",
      notes: "Updated notes",
      userId: "user-1"
    });

    expect(projects.updateWorkflowStep).toHaveBeenCalled();
    expect(activity.writeActivity).not.toHaveBeenCalled();
  });
});

describe("canTransitionWorkflowStep", () => {
  it("allows idempotent and forward transitions", async () => {
    const { canTransitionWorkflowStep } = await import("./workflows");
    expect(canTransitionWorkflowStep("pending", "pending")).toBe(true);
    expect(canTransitionWorkflowStep("pending", "in_progress")).toBe(true);
    expect(canTransitionWorkflowStep("blocked", "completed")).toBe(true);
  });

  it("rejects backward transitions from completed", async () => {
    const { canTransitionWorkflowStep } = await import("./workflows");
    expect(canTransitionWorkflowStep("completed", "in_progress")).toBe(false);
    expect(canTransitionWorkflowStep("completed", "pending")).toBe(false);
  });
});
