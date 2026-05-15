import { z } from "zod";

export const inviteUserSchema = z.object({
  email: z.string().email(),
  fullName: z.string().min(2),
  roleKey: z.enum(["admin", "sales", "operations", "supervisor", "service_team"])
});

export const teamActiveSchema = z.object({
  userId: z.string().uuid(),
  isActive: z.coerce.boolean()
});

export const resetPasswordSchema = z.object({
  email: z.string().email()
});

export const assignRoleSchema = z.object({
  userId: z.string().uuid(),
  roleKey: z.enum(["admin", "sales", "operations", "supervisor", "service_team"])
});
