export type ActionResponse<T = unknown> =
  | { ok: true; data?: T; message?: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string[]> };

export function actionError<T = unknown>(error: unknown): ActionResponse<T> {
  if (typeof error === "object" && error && "digest" in error) {
    const digest = String((error as { digest?: unknown }).digest ?? "");
    if (digest.includes("NEXT_REDIRECT") || digest.includes("NEXT_NOT_FOUND")) {
      throw error;
    }
  }
  if (error instanceof Error) return { ok: false, error: error.message };
  return { ok: false, error: "Something went wrong." };
}

export function assertActionSuccess<T>(response: ActionResponse<T>): { ok: true; data?: T; message?: string } {
  if (!response.ok) throw new Error(response.error);
  return response;
}
