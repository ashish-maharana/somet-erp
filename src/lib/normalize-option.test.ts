import { describe, expect, it } from "vitest";
import { INQUIRY_SOURCE_OPTIONS } from "./form-options";
import { canonicalizeOption, normalizeFreeText, toOptionalCanonicalOption } from "./normalize-option";

describe("normalize-option", () => {
  it("normalizes spacing and trim", () => {
    expect(normalizeFreeText("  Referral   Partner ")).toBe("Referral Partner");
  });

  it("canonicalizes known options case-insensitively", () => {
    expect(canonicalizeOption(" referral ", INQUIRY_SOURCE_OPTIONS)).toBe("Referral");
    expect(canonicalizeOption("REFERRAL", INQUIRY_SOURCE_OPTIONS)).toBe("Referral");
  });

  it("returns undefined for empty optional option values", () => {
    expect(toOptionalCanonicalOption("   ", INQUIRY_SOURCE_OPTIONS)).toBeUndefined();
  });
});
