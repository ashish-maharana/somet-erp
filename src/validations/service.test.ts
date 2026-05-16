import { describe, expect, it } from "vitest";
import { serviceRequestSchema } from "./service";

describe("serviceRequestSchema", () => {
  const base = {
    issueDescription: "Handle glass alignment issue",
    urgency: "normal" as const,
    scheduledAt: ""
  };

  it("requires at least one source among project/client/manual", () => {
    const parsed = serviceRequestSchema.safeParse({
      ...base,
      projectId: "",
      clientId: "",
      clientNameManual: ""
    });
    expect(parsed.success).toBe(false);
  });

  it("accepts project only", () => {
    const parsed = serviceRequestSchema.safeParse({
      ...base,
      projectId: "123e4567-e89b-12d3-a456-426614174000",
      clientId: "",
      clientNameManual: ""
    });
    expect(parsed.success).toBe(true);
  });

  it("accepts client only", () => {
    const parsed = serviceRequestSchema.safeParse({
      ...base,
      projectId: "",
      clientId: "123e4567-e89b-12d3-a456-426614174000",
      clientNameManual: ""
    });
    expect(parsed.success).toBe(true);
  });

  it("accepts manual client only", () => {
    const parsed = serviceRequestSchema.safeParse({
      ...base,
      projectId: "",
      clientId: "",
      clientNameManual: "Walk-in client"
    });
    expect(parsed.success).toBe(true);
  });
});
