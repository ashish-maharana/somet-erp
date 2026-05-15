import { describe, expect, it } from "vitest";
import { generateNextOrderCode } from "./orders";

describe("generateNextOrderCode", () => {
  it("starts at SL00001 when no prior order exists", () => {
    expect(generateNextOrderCode(null)).toBe("SL00001");
  });

  it("increments the latest SL code", () => {
    expect(generateNextOrderCode("SL00041")).toBe("SL00042");
  });
});
