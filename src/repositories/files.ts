import { randomUUID } from "node:crypto";
import { getRepositoryClient, throwIfError } from "@/repositories/base";
import type { FileItem, FileOwnerType } from "@/types/erp";

export async function uploadLinkedFile(input: {
  file: File;
  ownerType: FileOwnerType;
  ownerId: string;
  label?: string;
  userId: string;
}) {
  if (input.file.size === 0) throw new Error("Cannot upload an empty file.");

  const supabase = getRepositoryClient();
  const safeName = input.file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const path = `${input.ownerType}/${input.ownerId}/${randomUUID()}-${safeName}`;
  const bytes = Buffer.from(await input.file.arrayBuffer());

  const { error: uploadError } = await supabase.storage.from("erp-files").upload(path, bytes, {
    contentType: input.file.type || "application/octet-stream",
    upsert: false
  });
  throwIfError(uploadError);

  const { data: fileRow, error: fileError } = await supabase
    .from("erp_files")
    .insert({
      bucket: "erp-files",
      path,
      file_name: input.file.name,
      mime_type: input.file.type || null,
      size_bytes: input.file.size,
      uploaded_by: input.userId
    })
    .select("id")
    .single();
  throwIfError(fileError);
  if (!fileRow) throw new Error("File metadata could not be created.");

  const { error: linkError } = await supabase.from("erp_file_links").insert({
    file_id: fileRow.id,
    owner_type: input.ownerType,
    owner_id: input.ownerId,
    label: input.label || null
  });
  throwIfError(linkError);

  return { id: String(fileRow.id), path };
}

export async function uploadLinkedFiles(input: {
  files: File[];
  ownerType: FileOwnerType;
  ownerId: string;
  label?: string;
  userId: string;
}) {
  const uploaded = [];
  for (const file of input.files) {
    uploaded.push(await uploadLinkedFile({ ...input, file }));
  }
  return uploaded;
}

export async function listLinkedFiles(ownerType: FileOwnerType, ownerId: string) {
  const supabase = getRepositoryClient();
  const { data, error } = await supabase
    .from("erp_file_links")
    .select("label, erp_files(id, path, file_name, mime_type, size_bytes, created_at, uploader:erp_profiles!erp_files_uploaded_by_fkey(full_name))")
    .eq("owner_type", ownerType)
    .eq("owner_id", ownerId)
    .order("created_at", { ascending: false })
    .returns<
      {
        label: string | null;
        erp_files: {
          id: string;
          path: string;
          file_name: string;
          mime_type: string | null;
          size_bytes: number | null;
          created_at: string;
          uploader: { full_name: string } | null;
        } | null;
      }[]
    >();
  throwIfError(error);

  const files = await Promise.all(
    (data ?? []).flatMap((row) => (row.erp_files ? [{ label: row.label, file: row.erp_files }] : [])).map(async (row) => {
      const { data: signed } = await supabase.storage.from("erp-files").createSignedUrl(row.file.path, 60 * 10);
      return {
        id: row.file.id,
        fileName: row.file.file_name,
        mimeType: row.file.mime_type,
        sizeBytes: row.file.size_bytes,
        signedUrl: signed?.signedUrl ?? null,
        createdAt: row.file.created_at,
        label: row.label,
        uploadedByName: row.file.uploader?.full_name ?? null
      } satisfies FileItem;
    })
  );

  return files;
}
