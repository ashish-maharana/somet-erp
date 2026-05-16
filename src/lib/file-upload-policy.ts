export const MAX_FILES_PER_UPLOAD = 5;
export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export const ALLOWED_FILE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
]);

export const ALLOWED_FILE_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif", ".pdf", ".doc", ".docx"]);

export const FILE_INPUT_ACCEPT = ".jpg,.jpeg,.png,.webp,.gif,.pdf,.doc,.docx";

export function isAllowedFile(file: File) {
  const lowerName = file.name.toLowerCase();
  const extensionAllowed = Array.from(ALLOWED_FILE_EXTENSIONS).some((ext) => lowerName.endsWith(ext));
  const mimeAllowed = ALLOWED_FILE_MIME_TYPES.has(file.type);
  return extensionAllowed && mimeAllowed;
}

