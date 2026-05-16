import { describe, expect, it } from "vitest";
import { assignRoleSchema, inviteUserSchema, teamActiveSchema } from "@/validations/team";

describe("team multi-role validation", () => {
  it("requires at least one role for invite", () => {
    const parsed = inviteUserSchema.safeParse({
      email: "user@example.com",
      fullName: "Test User",
      roleKeys: []
    });
    expect(parsed.success).toBe(false);
  });

  it("deduplicates invite roles", () => {
    const parsed = inviteUserSchema.safeParse({
      email: "user@example.com",
      fullName: "Test User",
      roleKeys: ["sales", "sales", "operations"]
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.roleKeys).toEqual(["sales", "operations"]);
    }
  });

  it("accepts assign roles array and deduplicates", () => {
    const parsed = assignRoleSchema.safeParse({
      userId: "72b4476d-61b8-46df-9a95-74e8eaa34965",
      roleKeys: ["supervisor", "supervisor", "service_team"]
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.roleKeys).toEqual(["supervisor", "service_team"]);
    }
  });

  it("parses boolean strings correctly for team active toggle", () => {
    const active = teamActiveSchema.parse({
      userId: "72b4476d-61b8-46df-9a95-74e8eaa34965",
      isActive: "true"
    });
    const inactive = teamActiveSchema.parse({
      userId: "72b4476d-61b8-46df-9a95-74e8eaa34965",
      isActive: "false"
    });
    expect(active.isActive).toBe(true);
    expect(inactive.isActive).toBe(false);
  });
});
