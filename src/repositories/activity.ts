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
  const supabase = await getRepositoryClient();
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
  const supabase = await getRepositoryClient();
  let query = supabase
    .from("erp_activity_logs")
    .select("id, action, description, created_at, created_by")
    .order("created_at", { ascending: false })
    .limit(20);

  if (entityType) query = query.eq("entity_type", entityType);
  if (entityId) query = query.eq("entity_id", entityId);

  const { data, error } = await query.returns<{ id: string; action: string; description: string; created_at: string; created_by: string | null }[]>();
  throwIfError(error);

  const rows = data ?? [];
  const actorIds = Array.from(new Set(rows.flatMap((row) => (row.created_by ? [row.created_by] : []))));
  const actorNameById = new Map<string, string>();

  if (actorIds.length > 0) {
    const { data: actors, error: actorsError } = await supabase
      .from("erp_profiles")
      .select("id, full_name")
      .in("id", actorIds)
      .returns<{ id: string; full_name: string }[]>();
    throwIfError(actorsError);
    (actors ?? []).forEach((actor) => actorNameById.set(actor.id, actor.full_name));
  }

  return rows.map(
    (row): ActivityItem => ({
      id: row.id,
      action: row.action,
      description: row.description,
      createdAt: row.created_at,
      actorName: row.created_by ? actorNameById.get(row.created_by) ?? null : null
    })
  );
}

