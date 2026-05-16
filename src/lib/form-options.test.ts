import { describe, expect, it } from "vitest";
import { FOLLOWUP_TYPE_OPTIONS, INQUIRY_SOURCE_OPTIONS, PRODUCT_INTEREST_OPTIONS, QUOTATION_STATUS_OPTIONS, isKnownOption } from "./form-options";

describe("form options catalogs", () => {
  it("contains expected controlled values", () => {
    expect(PRODUCT_INTEREST_OPTIONS.length).toBeGreaterThan(0);
    expect(INQUIRY_SOURCE_OPTIONS).toContain("Referral");
    expect(QUOTATION_STATUS_OPTIONS).toContain("approved");
    expect(FOLLOWUP_TYPE_OPTIONS).toContain("follow_up");
  });

  it("detects known vs unknown options correctly", () => {
    expect(isKnownOption("Referral", INQUIRY_SOURCE_OPTIONS)).toBe(true);
    expect(isKnownOption("RandomSource", INQUIRY_SOURCE_OPTIONS)).toBe(false);
    expect(isKnownOption(undefined, INQUIRY_SOURCE_OPTIONS)).toBe(false);
  });
});
