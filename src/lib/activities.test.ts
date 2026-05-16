import { describe, expect, it } from "vitest";
import { parseActivitiesPayload } from "./activities";

describe("parseActivitiesPayload", () => {
  it("parses JSON array payload", () => {
    expect(parseActivitiesPayload('["Execution check","Client discussion"]')).toEqual(["Execution check", "Client discussion"]);
  });

  it("dedupes and trims values", () => {
    expect(parseActivitiesPayload('["Execution check","Execution check","  Client discussion  "]')).toEqual([
      "Execution check",
      "Client discussion"
    ]);
  });

  it("falls back to comma-separated legacy payload", () => {
    expect(parseActivitiesPayload("Execution check, Client discussion, Execution check")).toEqual([
      "Execution check",
      "Client discussion"
    ]);
  });
});
