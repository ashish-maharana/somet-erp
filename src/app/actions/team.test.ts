import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn()
}));

vi.mock("@/server/auth", () => ({
  requirePermission: vi.fn()
}));

vi.mock("@/repositories/team", () => ({
  createTeamMember: vi.fn()
}));

describe("createTeamMemberAction", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns success message when onboarding email is sent", async () => {
    const auth = await import("@/server/auth");
    const repo = await import("@/repositories/team");
    const { createTeamMemberAction } = await import("./team");
    vi.mocked(auth.requirePermission).mockResolvedValue({ id: "admin-1" } as never);
    vi.mocked(repo.createTeamMember).mockResolvedValue({
      id: "user-1",
      onboardingEmailSent: true,
      onboardingError: null
    });

    const formData = new FormData();
    formData.set("email", "user@example.com");
    formData.set("fullName", "Test User");
    formData.append("roleKeys", "sales");

    const result = await createTeamMemberAction({ ok: true }, formData);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.message).toContain("Password setup email sent");
  });

  it("returns partial-success message when onboarding email fails", async () => {
    const auth = await import("@/server/auth");
    const repo = await import("@/repositories/team");
    const { createTeamMemberAction } = await import("./team");
    vi.mocked(auth.requirePermission).mockResolvedValue({ id: "admin-1" } as never);
    vi.mocked(repo.createTeamMember).mockResolvedValue({
      id: "user-1",
      onboardingEmailSent: false,
      onboardingError: "smtp down"
    });

    const formData = new FormData();
    formData.set("email", "user@example.com");
    formData.set("fullName", "Test User");
    formData.append("roleKeys", "sales");

    const result = await createTeamMemberAction({ ok: true }, formData);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.message).toContain("could not be sent");
  });
});
