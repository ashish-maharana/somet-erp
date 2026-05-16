import { describe, expect, it } from "vitest";
import { canTransitionServiceStatus } from "./service";

describe("canTransitionServiceStatus", () => {
  it("allows idempotent transitions", () => {
    expect(canTransitionServiceStatus("assigned", "assigned")).toBe(true);
  });

  it("allows valid forward transitions", () => {
    expect(canTransitionServiceStatus("open", "assigned")).toBe(true);
    expect(canTransitionServiceStatus("in_progress", "resolved")).toBe(true);
    expect(canTransitionServiceStatus("resolved", "closed")).toBe(true);
  });

  it("rejects invalid backward transitions", () => {
    expect(canTransitionServiceStatus("closed", "open")).toBe(false);
    expect(canTransitionServiceStatus("resolved", "in_progress")).toBe(false);
    expect(canTransitionServiceStatus("in_progress", "assigned")).toBe(false);
  });
});
