import { getRepositoryClient, throwIfError } from "@/repositories/base";
import type { ActivityItem } from "@/types/erp";

export async function writeActivity(input: {
  entityType: string;
  entityId: string;
  action: string;
  description: string;
  userId?: string;
  afterData?: unknown;
}) {
  const supabase = getRepositoryClient();
  const { error } = await supabase.from("erp_activity_logs").insert({
    entity_type: input.entityType,
    entity_id: input.entityId,
    action: input.action,
    description: input.description,
    created_by: input.userId ?? null,
    after_data: input.afterData ?? null
  });
  throwIfError(error);
}

export async function listActivity(entityType?: string, entityId?: string) {
  const supabase = getRepositoryClient();
  let query = supabase
    .from("erp_activity_logs")
    .select("id, action, description, created_at, actor:erp_profiles!erp_activity_logs_created_by_fkey(full_name)")
    .order("created_at", { ascending: false })
    .limit(30);

  if (entityType) query = query.eq("entity_type", entityType);
  if (entityId) query = query.eq("entity_id", entityId);

  const { data, error } = await query.returns<{ id: string; action: string; description: string; created_at: string; actor: { full_name: string } | null }[]>();
  throwIfError(error);
  return (data ?? []).map(
    (row): ActivityItem => ({
      id: row.id,
      action: row.action,
      description: row.description,
      createdAt: row.created_at,
      actorName: row.actor?.full_name ?? null
    })
  );
}
