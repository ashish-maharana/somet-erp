import { createSupabaseAdminClient } from "@/server/supabase/server";

export function getRepositoryClient() {
  return createSupabaseAdminClient();
}

export function getAdminRepositoryClient() {
  return createSupabaseAdminClient();
}

export function throwIfError(error: unknown) {
  if (error && typeof error === "object" && "message" in error) {
    throw new Error(String((error as { message: unknown }).message));
  }
}
