import { getRepositoryClient, throwIfError } from "@/repositories/base";
import type { RoleKey, UserOption } from "@/types/erp";

export type TeamMemberItem = {
  id: string;
  fullName: string;
  phone: string | null;
  isActive: boolean;
  roles: string[];
  roleKeys: RoleKey[];
};

export async function listTeamMembers() {
  const supabase = getRepositoryClient();
  const { data, error } = await supabase
    .from("erp_profiles")
    .select("id, full_name, phone, is_active, erp_user_roles(erp_roles(key, name))")
    .order("full_name", { ascending: true })
    .returns<
      {
        id: string;
        full_name: string;
        phone: string | null;
        is_active: boolean;
        erp_user_roles: { erp_roles: { key: string; name: string } | null }[] | null;
      }[]
    >();
  throwIfError(error);
  return (data ?? []).map(
    (row): TeamMemberItem => ({
      id: row.id,
      fullName: row.full_name,
      phone: row.phone,
      isActive: row.is_active,
      roles: row.erp_user_roles?.flatMap((role) => (role.erp_roles?.name ? [role.erp_roles.name] : [])) ?? [],
      roleKeys: (row.erp_user_roles?.flatMap((role) => (role.erp_roles?.key ? [role.erp_roles.key] : [])) ?? []) as RoleKey[]
    })
  );
}

export async function listActiveUsers(roleName?: string) {
  const supabase = getRepositoryClient();
  let profileIds: string[] | null = null;
  if (roleName) {
    const { data: matchedRoleRows, error: matchedRoleError } = await supabase
      .from("erp_user_roles")
      .select("user_id, erp_roles!inner(name), erp_profiles!inner(is_active)")
      .eq("erp_roles.name", roleName)
      .eq("erp_profiles.is_active", true)
      .returns<{ user_id: string }[]>();
    throwIfError(matchedRoleError);
    profileIds = Array.from(new Set((matchedRoleRows ?? []).map((row) => row.user_id)));
    if (profileIds.length === 0) return [];
  }

  let query = supabase
    .from("erp_profiles")
    .select("id, full_name, erp_user_roles(erp_roles(name))")
    .eq("is_active", true)
    .order("full_name", { ascending: true });

  if (profileIds) {
    query = query.in("id", profileIds);
  }

  const { data, error } = await query.returns<
    {
      id: string;
      full_name: string;
      erp_user_roles: { erp_roles: { name: string } | null }[] | null;
    }[]
  >();
  throwIfError(error);

  return (data ?? []).map((row): UserOption => ({
    id: row.id,
    fullName: row.full_name,
    roles: row.erp_user_roles?.flatMap((role) => (role.erp_roles?.name ? [role.erp_roles.name] : [])) ?? []
  }));
}

export async function createTeamMember(input: { email: string; fullName: string; roleKeys: RoleKey[] }) {
  const supabase = getRepositoryClient();
  const email = input.email.trim();
  if (!email) throw new Error("Email is required.");

  const { data: authUser, error: authError } = await supabase.auth.admin.createUser({
    email,
    email_confirm: true
  });
  throwIfError(authError);
  if (!authUser.user) throw new Error("User could not be created.");

  const { error: profileError } = await supabase.from("erp_profiles").insert({
    id: authUser.user.id,
    full_name: input.fullName
  });
  throwIfError(profileError);

  const { data: roles, error: rolesError } = await supabase.from("erp_roles").select("id, key").in("key", input.roleKeys);
  throwIfError(rolesError);
  const roleIds = (roles ?? []).map((row) => row.id);
  if (roleIds.length !== input.roleKeys.length) throw new Error("One or more selected roles could not be found.");

  const { error: assignError } = await supabase.from("erp_user_roles").insert(roleIds.map((roleId) => ({ user_id: authUser.user.id, role_id: roleId })));
  throwIfError(assignError);

  let onboardingEmailSent = true;
  let onboardingError: string | null = null;
  const { error: recoveryError } = await supabase.auth.resetPasswordForEmail(email);
  if (recoveryError) {
    onboardingEmailSent = false;
    onboardingError = recoveryError.message;
  }

  return { id: authUser.user.id, onboardingEmailSent, onboardingError };
}

export async function setTeamMemberActive(userId: string, isActive: boolean) {
  const { error } = await getRepositoryClient()
    .from("erp_profiles")
    .update({ is_active: isActive, updated_at: new Date().toISOString() })
    .eq("id", userId);
  throwIfError(error);
}

export async function assignUserRoles(input: { userId: string; roleKeys: RoleKey[] }) {
  const supabase = getRepositoryClient();
  const uniqueRoleKeys = Array.from(new Set(input.roleKeys));
  const { data: roles, error: rolesError } = await supabase.from("erp_roles").select("id, key").in("key", uniqueRoleKeys);
  throwIfError(rolesError);
  const selectedRoleIds = (roles ?? []).map((row) => row.id);
  if (selectedRoleIds.length !== uniqueRoleKeys.length) throw new Error("One or more selected roles could not be found.");

  const notInList = `(${selectedRoleIds.join(",")})`;
  const { error: deleteError } = await supabase.from("erp_user_roles").delete().eq("user_id", input.userId).not("role_id", "in", notInList);
  throwIfError(deleteError);

  const { data: currentRows, error: currentError } = await supabase
    .from("erp_user_roles")
    .select("role_id")
    .eq("user_id", input.userId)
    .in("role_id", selectedRoleIds)
    .returns<{ role_id: string }[]>();
  throwIfError(currentError);

  const currentRoleIds = new Set((currentRows ?? []).map((row) => row.role_id));
  const missingRoleIds = selectedRoleIds.filter((id) => !currentRoleIds.has(id));
  if (missingRoleIds.length > 0) {
    const { error: insertError } = await supabase.from("erp_user_roles").insert(missingRoleIds.map((roleId) => ({ user_id: input.userId, role_id: roleId })));
    throwIfError(insertError);
  }
}

export async function generatePasswordResetLink(email: string) {
  const { data, error } = await getRepositoryClient().auth.admin.generateLink({
    type: "recovery",
    email
  });
  throwIfError(error);
  return data.properties?.action_link ?? null;
}
