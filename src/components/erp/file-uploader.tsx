"use client";

import { Upload } from "lucide-react";
import { Button } from "@/components/ui/button";

export function FileUploader({ name = "files" }: { name?: string }) {
  return (
    <label className="flex min-h-32 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-zinc-300 bg-zinc-50/60 p-4 text-center text-sm text-zinc-500 transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950/40 dark:text-zinc-400 dark:hover:bg-zinc-900/70">
      <Upload className="mb-2 text-zinc-700 dark:text-zinc-300" size={20} />
      <span className="font-medium text-zinc-950 dark:text-zinc-100">Upload files</span>
      <span className="mt-1 text-xs">Drawings, PDFs, site photos, and images</span>
      <input name={name} type="file" multiple className="sr-only" />
      <Button type="button" variant="secondary" className="mt-3">
        Select files
      </Button>
    </label>
  );
}
