import { describe, expect, it, vi } from "vitest";

vi.mock("@/repositories/projects", () => ({
  updateWorkflowStep: vi.fn(),
  closeProject: vi.fn(),
  assertProjectCanClose: vi.fn()
}));

vi.mock("@/repositories/activity", () => ({
  writeActivity: vi.fn()
}));

describe("changeWorkflowStep", () => {
  it("closes the project when the closing step is completed", async () => {
    const projects = await import("@/repositories/projects");
    const { changeWorkflowStep } = await import("./workflows");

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
});
