import { describe, expect, it } from "vitest";
import { calculateServiceDueDate } from "./service-due";

describe("calculateServiceDueDate", () => {
  it("sets service due six months after the reference date", () => {
    expect(calculateServiceDueDate(new Date("2026-01-15T00:00:00.000Z")).toISOString().slice(0, 10)).toBe("2026-07-15");
  });
});
