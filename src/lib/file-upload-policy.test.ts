import { describe, expect, it } from "vitest";
import { isAllowedFile, MAX_FILES_PER_UPLOAD, MAX_FILE_SIZE_BYTES } from "@/lib/file-upload-policy";

function makeFile(name: string, type: string, size = 1024) {
  const blob = new Blob(["x".repeat(Math.max(1, Math.min(size, 1024)))], { type });
  return new File([blob], name, { type });
}

describe("file-upload-policy", () => {
  it("keeps expected limits", () => {
    expect(MAX_FILES_PER_UPLOAD).toBe(5);
    expect(MAX_FILE_SIZE_BYTES).toBe(10 * 1024 * 1024);
  });

  it("accepts supported files", () => {
    expect(isAllowedFile(makeFile("a.jpg", "image/jpeg"))).toBe(true);
    expect(isAllowedFile(makeFile("a.pdf", "application/pdf"))).toBe(true);
    expect(isAllowedFile(makeFile("a.docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"))).toBe(true);
  });

  it("rejects unsupported files", () => {
    expect(isAllowedFile(makeFile("a.exe", "application/x-msdownload"))).toBe(false);
    expect(isAllowedFile(makeFile("a.png", "application/octet-stream"))).toBe(false);
  });
});

