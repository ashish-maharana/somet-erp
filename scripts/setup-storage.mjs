import { createClient } from "@supabase/supabase-js";

process.loadEnvFile?.(".env");

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceRoleKey) {
  throw new Error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.");
}

const supabase = createClient(url, serviceRoleKey, {
  auth: { persistSession: false, autoRefreshToken: false }
});

const { data: existing } = await supabase.storage.getBucket("erp-files");

if (!existing) {
  const { error } = await supabase.storage.createBucket("erp-files", {
    public: false,
    fileSizeLimit: 52428800,
    allowedMimeTypes: [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/heic",
      "application/pdf",
      "application/dwg",
      "application/octet-stream"
    ]
  });
  if (error) throw error;
  console.log("storage bucket created: erp-files");
} else {
  const { error } = await supabase.storage.updateBucket("erp-files", {
    public: false,
    fileSizeLimit: 52428800,
    allowedMimeTypes: [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/heic",
      "application/pdf",
      "application/dwg",
      "application/octet-stream"
    ]
  });
  if (error) throw error;
  console.log("storage bucket updated: erp-files");
}
