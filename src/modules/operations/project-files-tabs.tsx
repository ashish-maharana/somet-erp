"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { FilesListView } from "@/modules/files/files-list-view";
import { filterFilesByStepTab, getVisibleFiles } from "@/modules/files/files-list-view.utils";
import type { FileItem, WorkflowStepItem } from "@/types/erp";

const PAGE_SIZE = 12;

export function ProjectFilesTabs({ files, steps }: { files: FileItem[]; steps: WorkflowStepItem[] }) {
  const stepNames = useMemo(() => Array.from(new Set(steps.map((step) => step.name))), [steps]);
  const tabs = useMemo(() => ["All Files", ...stepNames], [stepNames]);
  const [activeTab, setActiveTab] = useState("All Files");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const filtered = useMemo(() => filterFilesByStepTab(files, activeTab), [activeTab, files]);

  const visibleFiles = getVisibleFiles(filtered, visibleCount);
  const hasMore = filtered.length > visibleCount;

  return (
    <div className="space-y-4">
      <div className="flex gap-2 overflow-x-auto border-b border-zinc-200 pb-1 dark:border-zinc-800">
        {tabs.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => {
              setActiveTab(tab);
              setVisibleCount(PAGE_SIZE);
            }}
            className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-sm transition-all duration-300 ease-out ${
              activeTab === tab
                ? "bg-zinc-900 text-zinc-100 dark:bg-zinc-100 dark:text-zinc-900"
                : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-100"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>
      {filtered.length === 0 ? (
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          {activeTab === "All Files" ? "No files uploaded yet." : "No files uploaded for this step yet."}
        </p>
      ) : (
        <div className="space-y-3">
          <FilesListView files={visibleFiles} emptyText={activeTab === "All Files" ? "No files uploaded yet." : "No files uploaded for this step yet."} />
          {hasMore ? (
            <div className="flex justify-center">
              <Button type="button" variant="secondary" onClick={() => setVisibleCount((current) => current + PAGE_SIZE)}>
                Load more
              </Button>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
