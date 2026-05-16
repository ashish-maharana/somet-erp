"use server";

import { revalidatePath } from "next/cache";
import { actionError, type ActionResponse } from "@/server/action-response";
import { requirePermission } from "@/server/auth";
import { uploadLinkedFiles } from "@/repositories/files";
import { writeActivity } from "@/repositories/activity";
import { isAllowedFile, MAX_FILES_PER_UPLOAD, MAX_FILE_SIZE_BYTES } from "@/lib/file-upload-policy";
import { fileUploadSchema } from "@/validations/files";

export async function uploadFileAction(_: ActionResponse, formData: FormData): Promise<ActionResponse<{ count: number }>> {
  try {
    const user = await requirePermission("files.write");
    const parsed = fileUploadSchema.safeParse(Object.fromEntries(formData));
    if (!parsed.success) return { ok: false, error: "Check the upload fields.", fieldErrors: parsed.error.flatten().fieldErrors };
    const files = formData.getAll("file").filter((file): file is File => file instanceof File && file.size > 0);
    if (files.length === 0) throw new Error("Select at least one file to upload.");
    if (files.length > MAX_FILES_PER_UPLOAD) throw new Error(`You can upload up to ${MAX_FILES_PER_UPLOAD} files at a time.`);

    for (const file of files) {
      if (file.size > MAX_FILE_SIZE_BYTES) {
        throw new Error(`"${file.name}" exceeds 10MB.`);
      }
      if (!isAllowedFile(file)) {
        throw new Error(`"${file.name}" is not an allowed file type. Allowed: image, PDF, DOC, DOCX.`);
      }
    }

    const prefix = parsed.data.labelPrefix?.trim();
    const userLabel = parsed.data.label?.trim();
    const label = prefix ? `${prefix}${userLabel ? ` ${userLabel}` : ""}` : userLabel;

    const uploaded = await uploadLinkedFiles({
      files,
      ownerType: parsed.data.ownerType,
      ownerId: parsed.data.ownerId,
      label,
      userId: user.id
    });
    await writeActivity({
      entityType: parsed.data.ownerType,
      entityId: parsed.data.ownerId,
      action: "file_uploaded",
      description: `${uploaded.length} file${uploaded.length === 1 ? "" : "s"} uploaded.`,
      userId: user.id,
      afterData: { files: uploaded }
    });

    revalidatePath("/sales");
    revalidatePath("/operations");
    revalidatePath("/visits");
    revalidatePath("/service");
    if (parsed.data.ownerType === "project") {
      revalidatePath(`/operations/${parsed.data.ownerId}`);
    }
    return { ok: true, data: { count: uploaded.length }, message: "File uploaded." };
  } catch (error) {
    return actionError(error);
  }
}
