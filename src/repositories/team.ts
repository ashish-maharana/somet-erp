import { getRepositoryClient, throwIfError } from "@/repositories/base";
import type { RoleKey, UserOption } from "@/types/erp";

export type TeamMemberItem = {
  id: string;
  fullName: string;
  phone: string | null;
  isActive: boolean;
  roles: string[];
};

export async function listTeamMembers() {
  const supabase = getRepositoryClient();
  const { data, error } = await supabase
    .from("erp_profiles")
    .select("id, full_name, phone, is_active, erp_user_roles(erp_roles(name))")
    .order("full_name", { ascending: true })
    .returns<
      {
        id: string;
        full_name: string;
        phone: string | null;
        is_active: boolean;
        erp_user_roles: { erp_roles: { name: string } | null }[] | null;
      }[]
    >();
  throwIfError(error);
  return (data ?? []).map(
    (row): TeamMemberItem => ({
      id: row.id,
      fullName: row.full_name,
      phone: row.phone,
      isActive: row.is_active,
      roles: row.erp_user_roles?.flatMap((role) => (role.erp_roles?.name ? [role.erp_roles.name] : [])) ?? []
    })
  );
}

export async function listActiveUsers(roleName?: string) {
  const users = await listTeamMembers();
  return users
    .filter((user) => user.isActive && (!roleName || user.roles.includes(roleName)))
    .map((user): UserOption => ({ id: user.id, fullName: user.fullName, roles: user.roles }));
}

export async function createTeamMember(input: { email: string; fullName: string; roleKey: RoleKey }) {
  const supabase = getRepositoryClient();
  const { data: authUser, error: authError } = await supabase.auth.admin.createUser({
    email: input.email,
    email_confirm: true
  });
  throwIfError(authError);
  if (!authUser.user) throw new Error("User could not be created.");

  const { error: profileError } = await supabase.from("erp_profiles").insert({
    id: authUser.user.id,
    full_name: input.fullName
  });
  throwIfError(profileError);

  const { data: role, error: roleError } = await supabase.from("erp_roles").select("id").eq("key", input.roleKey).single();
  throwIfError(roleError);
  if (!role) throw new Error("Role could not be found.");

  const { error: assignError } = await supabase.from("erp_user_roles").insert({
    user_id: authUser.user.id,
    role_id: role.id
  });
  throwIfError(assignError);
  return { id: authUser.user.id };
}

export async function setTeamMemberActive(userId: string, isActive: boolean) {
  const { error } = await getRepositoryClient()
    .from("erp_profiles")
    .update({ is_active: isActive, updated_at: new Date().toISOString() })
    .eq("id", userId);
  throwIfError(error);
}

export async function assignUserRole(input: { userId: string; roleKey: RoleKey }) {
  const supabase = getRepositoryClient();
  const { data: role, error: roleError } = await supabase.from("erp_roles").select("id").eq("key", input.roleKey).single();
  throwIfError(roleError);
  if (!role) throw new Error("Role could not be found.");

  const { error: clearError } = await supabase.from("erp_user_roles").delete().eq("user_id", input.userId);
  throwIfError(clearError);

  const { error } = await supabase.from("erp_user_roles").insert({ user_id: input.userId, role_id: role.id });
  throwIfError(error);
}

export async function generatePasswordResetLink(email: string) {
  const { data, error } = await getRepositoryClient().auth.admin.generateLink({
    type: "recovery",
    email
  });
  throwIfError(error);
  return data.properties?.action_link ?? null;
}
