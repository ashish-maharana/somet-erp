import { createClient } from "@supabase/supabase-js";

process.loadEnvFile?.(".env");

const email = process.env.ADMIN_EMAIL;
const password = process.env.ADMIN_PASSWORD;
const fullName = process.env.ADMIN_FULL_NAME ?? "SOMET Admin";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceRoleKey) {
  throw new Error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env before bootstrapping.");
}

if (!email || !password) {
  throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD in .env before running npm.cmd run bootstrap:admin.");
}

const supabase = createClient(url, serviceRoleKey, {
  auth: { persistSession: false, autoRefreshToken: false }
});

const { data: created, error: createError } = await supabase.auth.admin.createUser({
  email,
  password,
  email_confirm: true,
  user_metadata: { full_name: fullName }
});

if (createError && !createError.message.toLowerCase().includes("already")) {
  throw createError;
}

let userId = created.user?.id;
if (!userId) {
  const { data: users, error: listError } = await supabase.auth.admin.listUsers();
  if (listError) throw listError;
  userId = users.users.find((user) => user.email?.toLowerCase() === email.toLowerCase())?.id;
}

if (!userId) throw new Error("Could not resolve admin user id.");

const { error: profileError } = await supabase.from("erp_profiles").upsert({
  id: userId,
  full_name: fullName,
  is_active: true,
  updated_at: new Date().toISOString()
});
if (profileError) throw profileError;

const { data: role, error: roleError } = await supabase.from("erp_roles").select("id").eq("key", "admin").single();
if (roleError) throw roleError;

const { error: roleAssignError } = await supabase.from("erp_user_roles").upsert({
  user_id: userId,
  role_id: role.id
});
if (roleAssignError) throw roleAssignError;

console.log(`Admin ready: ${email}`);
