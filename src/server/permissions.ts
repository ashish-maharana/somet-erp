import type { CurrentUser, PermissionKey } from "@/types/erp";

export function hasPermission(user: Pick<CurrentUser, "roles" | "permissions">, permission: PermissionKey) {
  return user.roles.includes("admin") || user.permissions.includes(permission);
}
