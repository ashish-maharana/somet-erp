import { describe, expect, it } from "vitest";
import { buildSalesFilterHref } from "@/modules/sales/sales-filters";

describe("buildSalesFilterHref", () => {
  it("sets q and stage and removes paging params", () => {
    const current = new URLSearchParams("page=4&pageSize=20&x=1");
    const href = buildSalesFilterHref("/sales", current, "alpha", "quotation_stage");
    expect(href).toBe("/sales?x=1&q=alpha&stage=quotation_stage");
  });

  it("removes q when cleared", () => {
    const current = new URLSearchParams("q=alpha&stage=lost&page=2");
    const href = buildSalesFilterHref("/sales", current, "   ", "lost");
    expect(href).toBe("/sales?stage=lost");
  });

  it("removes stage when cleared", () => {
    const current = new URLSearchParams("q=alpha&stage=lost&page=2");
    const href = buildSalesFilterHref("/sales", current, "alpha", " ");
    expect(href).toBe("/sales?q=alpha");
  });

  it("returns pathname when all filter params are cleared", () => {
    const current = new URLSearchParams("q=alpha&stage=lost&page=2&pageSize=20");
    const href = buildSalesFilterHref("/sales", current, "", "");
    expect(href).toBe("/sales");
  });
});
