"use client";

import Image from "next/image";
import { Download, Eye, FileImage, FileSpreadsheet, FileText } from "lucide-react";
import { Modal, ModalBody, ModalContent, ModalHeader, ModalTrigger } from "@/components/ui/modal";
import type { FileItem } from "@/types/erp";
import { extractStepNameFromLabel, formatFileBytes, formatFileDateTime } from "@/modules/files/files-list-view.utils";

type FilesListViewProps = {
  files: FileItem[];
  emptyText?: string;
};

export function FilesListView({ files, emptyText = "No files uploaded yet." }: FilesListViewProps) {
  if (files.length === 0) return <p className="text-sm text-zinc-500 dark:text-zinc-400">{emptyText}</p>;

  return (
    <>
      <div className="overflow-hidden rounded-xl border border-zinc-200/80 dark:border-zinc-800/80">
        <table className="hidden w-full min-w-[760px] border-collapse text-sm md:table">
          <thead className="bg-zinc-50/90 dark:bg-zinc-900/60">
            <tr className="text-left text-xs uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              <th className="px-4 py-3 font-medium">Preview</th>
              <th className="px-4 py-3 font-medium">File</th>
              <th className="px-4 py-3 font-medium">Step</th>
              <th className="px-4 py-3 font-medium">Type</th>
              <th className="px-4 py-3 font-medium">Size</th>
              <th className="px-4 py-3 font-medium">Uploaded By</th>
              <th className="px-4 py-3 font-medium">Uploaded At</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200/80 bg-white dark:divide-zinc-800/80 dark:bg-zinc-950/40">
            {files.map((file) => (
              <tr key={file.id} className="transition-all duration-300 ease-out hover:bg-zinc-50/70 dark:hover:bg-zinc-900/40">
                <td className="px-4 py-3">
                  <ThumbnailCell file={file} />
                </td>
                <td className="px-4 py-3">
                  <p className="max-w-[260px] truncate text-left font-medium text-zinc-900 dark:text-zinc-100" title={file.fileName}>
                    {file.fileName}
                  </p>
                  <p className="mt-1 max-w-[260px] truncate text-xs text-zinc-500 dark:text-zinc-400" title={file.label ?? undefined}>
                    {file.label ?? "No label"}
                  </p>
                </td>
                <td className="px-4 py-3 text-zinc-700 dark:text-zinc-300">{extractStepNameFromLabel(file.label) ?? "-"}</td>
                <td className="px-4 py-3 text-zinc-700 dark:text-zinc-300">{file.mimeType ?? "file"}</td>
                <td className="px-4 py-3 text-zinc-700 dark:text-zinc-300">{formatFileBytes(file.sizeBytes)}</td>
                <td className="px-4 py-3 text-zinc-700 dark:text-zinc-300">{file.uploadedByName ?? "Unknown"}</td>
                <td className="px-4 py-3 text-zinc-700 dark:text-zinc-300">{formatFileDateTime(file.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="divide-y divide-zinc-200/80 bg-white md:hidden dark:divide-zinc-800/80 dark:bg-zinc-950/40">
          {files.map((file) => (
            <div key={file.id} className="space-y-2 p-3">
              <div className="flex items-start gap-3">
                <ThumbnailCell file={file} />
                <p className="max-w-full truncate text-left text-sm font-medium text-zinc-900 dark:text-zinc-100" title={file.fileName}>
                  {file.fileName}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                <span>Step: {extractStepNameFromLabel(file.label) ?? "-"}</span>
                <span>Size: {formatFileBytes(file.sizeBytes)}</span>
                <span className="truncate" title={file.mimeType ?? undefined}>
                  Type: {file.mimeType ?? "file"}
                </span>
                <span className="truncate" title={file.uploadedByName ?? undefined}>
                  By: {file.uploadedByName ?? "Unknown"}
                </span>
                <span>{formatFileDateTime(file.createdAt)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

function ThumbnailCell({ file }: { file: FileItem }) {
  const isImage = Boolean(file.mimeType?.startsWith("image/")) && Boolean(file.signedUrl);
  if (!isImage) {
    return (
      <a
        href={file.signedUrl ?? "#"}
        target="_blank"
        rel="noreferrer"
        download={file.fileName}
        className="group flex h-12 w-16 items-center justify-center rounded-md border border-zinc-200 bg-zinc-50 text-zinc-500 transition-all duration-300 ease-out hover:border-zinc-300 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:border-zinc-600 dark:hover:bg-zinc-800"
        title={`Open or download ${file.fileName}`}
      >
        <div className="flex flex-col items-center gap-0.5">
          {renderFileTypeIcon(file)}
          <Download size={11} className="opacity-0 transition-opacity duration-300 ease-out group-hover:opacity-100" />
        </div>
      </a>
    );
  }

  return (
    <Modal>
      <ModalTrigger>
        <button
          type="button"
          className="group relative block h-12 w-16 overflow-hidden rounded-md border border-zinc-200 dark:border-zinc-700"
          aria-label={`Preview ${file.fileName}`}
          title={`Preview ${file.fileName}`}
        >
          <Image src={file.signedUrl!} alt={file.fileName} fill sizes="64px" className="object-cover" />
          <span className="absolute inset-0 flex items-center justify-center bg-zinc-950/50 opacity-0 transition-all duration-300 ease-out group-hover:opacity-100">
            <Eye size={14} className="text-white" />
          </span>
        </button>
      </ModalTrigger>
      <ModalContent className="!w-auto max-w-[95vw] overflow-hidden p-0">
        <ModalHeader title="Image preview" description={file.fileName} />
        <ModalBody>
          <div className="inline-block max-h-[82vh] max-w-[92vw] overflow-auto">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={file.signedUrl!} alt={file.fileName} className="h-auto w-auto max-h-[72vh] max-w-[90vw] rounded-md object-contain" />
            <div className="mt-3 border-t border-zinc-200/80 pt-2 text-xs text-zinc-600 dark:border-zinc-800/80 dark:text-zinc-300">
              <p className="font-medium text-zinc-900 dark:text-zinc-100">{file.fileName}</p>
              <p className="mt-1">{file.mimeType ?? "file"} | {formatFileBytes(file.sizeBytes)} | {formatFileDateTime(file.createdAt)}</p>
              <p className="mt-1">Uploaded by: {file.uploadedByName ?? "Unknown"}</p>
              <p className="mt-1 truncate" title={file.label ?? undefined}>Label: {file.label ?? "No label"}</p>
            </div>
          </div>
        </ModalBody>
      </ModalContent>
    </Modal>
  );
}

function renderFileTypeIcon(file: FileItem) {
  const mime = file.mimeType?.toLowerCase() ?? "";
  const name = file.fileName.toLowerCase();
  if (mime.startsWith("image/")) return <FileImage size={14} />;
  if (mime === "application/pdf" || name.endsWith(".pdf")) return <FileText size={14} />;
  if (name.endsWith(".doc") || name.endsWith(".docx") || mime.includes("wordprocessingml") || mime.includes("msword")) return <FileText size={14} />;
  if (name.endsWith(".xls") || name.endsWith(".xlsx") || mime.includes("spreadsheet")) return <FileSpreadsheet size={14} />;
  return <FileText size={14} />;
}
