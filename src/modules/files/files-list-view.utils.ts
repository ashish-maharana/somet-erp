import type { FileItem } from "@/types/erp";

export function formatFileBytes(bytes: number | null) {
  if (!bytes || bytes <= 0) return "-";
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(1)} MB`;
}

export function formatFileDateTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export function extractStepNameFromLabel(label: string | null) {
  if (!label) return null;
  const match = /^\[([^\]]+)\]/.exec(label.trim());
  return match?.[1] ?? null;
}

export function filterFilesByStepTab(files: FileItem[], tab: string) {
  if (tab === "All Files") return files;
  const prefix = `[${tab}]`;
  return files.filter((file) => (file.label ?? "").startsWith(prefix));
}

export function getVisibleFiles(files: FileItem[], visibleCount: number) {
  return files.slice(0, visibleCount);
}

