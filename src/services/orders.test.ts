import { describe, expect, it, vi } from "vitest";

vi.mock("@/repositories/projects", () => ({
  confirmInquiryOrderAtomic: vi.fn()
}));

vi.mock("@/repositories/activity", () => ({
  writeActivity: vi.fn()
}));

vi.mock("@/repositories/notifications", () => ({
  createNotificationsForRecipients: vi.fn(),
  listActiveRecipientIdsByRoleKeys: vi.fn()
}));

import { confirmInquiryOrder, generateNextOrderCode } from "./orders";

describe("generateNextOrderCode", () => {
  it("starts at SL00001 when no prior order exists", () => {
    expect(generateNextOrderCode(null)).toBe("SL00001");
  });

  it("increments the latest SL code", () => {
    expect(generateNextOrderCode("SL00041")).toBe("SL00042");
  });
});

describe("confirmInquiryOrder", () => {
  it("propagates duplicate-confirmation errors from atomic confirmation path", async () => {
    const projects = await import("@/repositories/projects");
    vi.mocked(projects.confirmInquiryOrderAtomic).mockRejectedValue(new Error("This inquiry is already confirmed as an order."));

    await expect(confirmInquiryOrder({ inquiryId: "inquiry-1", userId: "user-1" })).rejects.toThrow(
      "already confirmed as an order"
    );
  });

  it("returns result and emits side effects after atomic success", async () => {
    const projects = await import("@/repositories/projects");
    const activity = await import("@/repositories/activity");
    const notifications = await import("@/repositories/notifications");
    vi.mocked(projects.confirmInquiryOrderAtomic).mockResolvedValue({
      orderCode: "SL00042",
      projectId: "project-1"
    });
    vi.mocked(notifications.listActiveRecipientIdsByRoleKeys).mockResolvedValue(["user-1", "u2"]);

    const result = await confirmInquiryOrder({ inquiryId: "inquiry-1", userId: "user-1" });
    expect(result).toEqual({ orderCode: "SL00042", projectId: "project-1" });
    expect(activity.writeActivity).toHaveBeenCalled();
    expect(notifications.createNotificationsForRecipients).toHaveBeenCalledWith(
      expect.objectContaining({ recipientIds: ["u2"], type: "order_confirmed" })
    );
  });
});
