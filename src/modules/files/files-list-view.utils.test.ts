import { describe, expect, it } from "vitest";
import { extractStepNameFromLabel, filterFilesByStepTab, formatFileBytes, getVisibleFiles } from "@/modules/files/files-list-view.utils";
import type { FileItem } from "@/types/erp";

const files: FileItem[] = [
  {
    id: "1",
    fileName: "a.jpg",
    mimeType: "image/jpeg",
    sizeBytes: 2048,
    signedUrl: "https://example.com/a.jpg",
    createdAt: "2026-05-16T10:00:00.000Z",
    label: "[Procurement Sent] Site photo",
    uploadedByName: "SOMET Admin"
  },
  {
    id: "2",
    fileName: "b.pdf",
    mimeType: "application/pdf",
    sizeBytes: 4096,
    signedUrl: "https://example.com/b.pdf",
    createdAt: "2026-05-16T11:00:00.000Z",
    label: "[Final Measurements] Signed copy",
    uploadedByName: "SOMET Admin"
  }
];

describe("files-list-view utils", () => {
  it("extracts step name from prefixed labels", () => {
    expect(extractStepNameFromLabel("[Procurement Sent] File 1")).toBe("Procurement Sent");
    expect(extractStepNameFromLabel("No Prefix")).toBeNull();
  });

  it("filters files by step tab and all tab", () => {
    expect(filterFilesByStepTab(files, "All Files")).toHaveLength(2);
    expect(filterFilesByStepTab(files, "Procurement Sent")).toHaveLength(1);
    expect(filterFilesByStepTab(files, "Unknown Step")).toHaveLength(0);
  });

  it("applies visible count for load more behavior", () => {
    expect(getVisibleFiles(files, 1).map((file) => file.id)).toEqual(["1"]);
    expect(getVisibleFiles(files, 10).map((file) => file.id)).toEqual(["1", "2"]);
  });

  it("formats file sizes into compact readable values", () => {
    expect(formatFileBytes(null)).toBe("-");
    expect(formatFileBytes(600)).toBe("600 B");
    expect(formatFileBytes(2048)).toBe("2.0 KB");
  });
});
