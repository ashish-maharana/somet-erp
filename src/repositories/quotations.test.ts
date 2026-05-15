import { describe, expect, it } from "vitest";
import { makeQuotationNumber } from "./quotations";

describe("makeQuotationNumber", () => {
  it("creates a stable revisioned quotation number", () => {
    expect(makeQuotationNumber("12345678-aaaa-bbbb-cccc-123456789000", 3)).toBe("QT-12345678-R3");
  });
});
