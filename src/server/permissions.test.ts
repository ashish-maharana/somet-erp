import { describe, expect, it } from "vitest";
import { hasPermission } from "./permissions";

describe("hasPermission", () => {
  it("allows admins for every permission", () => {
    expect(hasPermission({ roles: ["admin"], permissions: [] }, "team.manage")).toBe(true);
  });

  it("allows explicit permissions", () => {
    expect(hasPermission({ roles: ["sales"], permissions: ["sales.read"] }, "sales.read")).toBe(true);
  });

  it("denies missing permissions", () => {
    expect(hasPermission({ roles: ["sales"], permissions: ["sales.read"] }, "team.manage")).toBe(false);
  });
});
