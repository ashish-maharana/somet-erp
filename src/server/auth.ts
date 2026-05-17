import { redirect } from "next/navigation";
import { cache } from "react";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/server/supabase/server";
import type { CurrentUser, PermissionKey } from "@/types/erp";

type RolePermissionRow = {
  erp_roles: {
    key: string;
    name: string;
    erp_role_permissions: { erp_permissions: { key: string } | null }[] | null;
  } | null;
};

const getCurrentUserCached = cache(async (): Promise<CurrentUser | null> => {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) return null;

  const admin = createSupabaseAdminClient();
  const { data: profile } = await admin
    .from("erp_profiles")
    .select("id, full_name, is_active")
    .eq("id", user.id)
    .single();

  if (!profile) {
    return {
      id: user.id,
      email: user.email,
      fullName: user.email ?? "SOMET User",
      roles: [],
      permissions: [],
      isActive: false
    };
  }

  const { data: rows } = await admin
    .from("erp_user_roles")
    .select("erp_roles(key, name, erp_role_permissions(erp_permissions(key)))")
    .eq("user_id", user.id)
    .returns<RolePermissionRow[]>();

  const roles = (rows ?? []).flatMap((row) => (row.erp_roles?.key ? [row.erp_roles.key] : []));
  const permissions = new Set<string>();
  rows?.forEach((row) => {
    row.erp_roles?.erp_role_permissions?.forEach((permissionRow: { erp_permissions: { key: string } | null }) => {
      const key = permissionRow.erp_permissions?.key;
      if (key) permissions.add(key);
    });
  });

  return {
    id: user.id,
    email: user.email,
    fullName: profile.full_name,
    roles: roles as CurrentUser["roles"],
    permissions: Array.from(permissions) as PermissionKey[],
    isActive: profile.is_active
  };
});

export async function getCurrentUser(): Promise<CurrentUser | null> {
  return getCurrentUserCached();
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user || !user.isActive) redirect("/login");
  return user;
}

export async function requirePermission(permission: PermissionKey) {
  const user = await requireUser();
  if (!user.permissions.includes(permission) && !user.roles.includes("admin")) {
    redirect("/dashboard");
  }
  return user;
}
