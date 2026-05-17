import { beforeEach, describe, expect, it, vi } from "vitest";

const redirectMock = vi.fn();
const getUserMock = vi.fn();
const profileQueryMock = vi.fn();
const rolesQueryMock = vi.fn();

vi.mock("next/navigation", () => ({
  redirect: redirectMock
}));

vi.mock("@/server/supabase/server", () => ({
  createSupabaseServerClient: vi.fn(async () => ({
    auth: {
      getUser: getUserMock
    }
  })),
  createSupabaseAdminClient: vi.fn(() => ({
    from: (table: string) => {
      if (table === "erp_profiles") return { select: () => ({ eq: () => ({ single: profileQueryMock }) }) };
      if (table === "erp_user_roles") return { select: () => ({ eq: () => ({ returns: rolesQueryMock }) }) };
      throw new Error(`Unexpected table ${table}`);
    }
  }))
}));

describe("auth", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getUserMock.mockResolvedValue({ data: { user: { id: "u1", email: "u1@test.com" } } });
    profileQueryMock.mockResolvedValue({ data: { id: "u1", full_name: "User One", is_active: true } });
    rolesQueryMock.mockResolvedValue({
      data: [{ erp_roles: { key: "sales", name: "Sales", erp_role_permissions: [{ erp_permissions: { key: "sales.read" } }] } }]
    });
  });

  it("resolves current user consistently across repeated calls", async () => {
    vi.resetModules();
    const auth = await import("./auth");
    const server = await import("@/server/supabase/server");

    const first = await auth.getCurrentUser();
    const second = await auth.getCurrentUser();

    expect(first).toEqual(second);
    expect(vi.mocked(server.createSupabaseServerClient).mock.calls.length).toBeLessThanOrEqual(2);
    expect(vi.mocked(server.createSupabaseAdminClient).mock.calls.length).toBeLessThanOrEqual(2);
  });

  it("redirects when permission is missing", async () => {
    vi.resetModules();
    rolesQueryMock.mockResolvedValue({ data: [] });
    const auth = await import("./auth");
    await auth.requirePermission("sales.read");
    expect(redirectMock).toHaveBeenCalledWith("/dashboard");
  });
});
