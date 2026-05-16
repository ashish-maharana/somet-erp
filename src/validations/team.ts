import { z } from "zod";

const roleKeyEnum = z.enum(["admin", "sales", "operations", "supervisor", "service_team"]);

export const inviteUserSchema = z.object({
  email: z.string().email(),
  fullName: z.string().min(2),
  roleKeys: z.array(roleKeyEnum).min(1).transform((items) => Array.from(new Set(items)))
});

export const teamActiveSchema = z.object({
  userId: z.string().uuid(),
  isActive: z
    .union([z.boolean(), z.enum(["true", "false"])])
    .transform((value) => (typeof value === "boolean" ? value : value === "true"))
});

export const resetPasswordSchema = z.object({
  email: z.string().email()
});

export const assignRoleSchema = z.object({
  userId: z.string().uuid(),
  roleKeys: z.array(roleKeyEnum).min(1).transform((items) => Array.from(new Set(items)))
});
