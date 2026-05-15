import Image from "next/image";
import type { FileItem } from "@/types/erp";

export function FileList({ files }: { files: FileItem[] }) {
  if (files.length === 0) return <p className="text-sm text-zinc-500 dark:text-zinc-400">No files uploaded yet.</p>;

  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {files.map((file) => (
        <a
          key={file.id}
          href={file.signedUrl ?? "#"}
          target="_blank"
          rel="noreferrer"
          className="rounded-xl border border-zinc-200 bg-white p-3 text-sm shadow-sm transition hover:border-zinc-300 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-950/70 dark:hover:border-zinc-700"
        >
          {file.mimeType?.startsWith("image/") && file.signedUrl ? (
            <Image src={file.signedUrl} alt={file.fileName} width={420} height={236} className="mb-3 aspect-video w-full rounded-md object-cover" />
          ) : null}
          <span className="block font-medium text-zinc-950 dark:text-zinc-100">{file.fileName}</span>
          <span className="mt-1 block text-xs text-zinc-500 dark:text-zinc-400">{file.label ?? file.mimeType ?? "file"}</span>
        </a>
      ))}
    </div>
  );
}
