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

const checks = [
  ["profiles", "erp_profiles"],
  ["roles", "erp_roles"],
  ["permissions", "erp_permissions"],
  ["clients", "erp_clients"],
  ["inquiries", "erp_inquiries"],
  ["projects", "erp_projects"],
  ["workflow steps", "erp_workflow_steps"],
  ["quotations", "erp_quotations"],
  ["files", "erp_files"],
  ["notifications", "erp_notifications"]
];

for (const [label, table] of checks) {
  const { error } = await supabase.from(table).select("*", { head: true, count: "exact" });
  if (error) throw new Error(`${label} check failed: ${error.message}`);
  console.log(`${label}: ok`);
}

const { data: bucket, error: bucketError } = await supabase.storage.getBucket("erp-files");
if (bucketError) throw new Error(`storage bucket check failed: ${bucketError.message}`);
console.log(`storage bucket: ${bucket.name}`);
