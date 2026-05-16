export function parseActivitiesPayload(raw: string | undefined) {
  if (!raw) return undefined;
  const value = raw.trim();
  if (!value) return undefined;

  if (value.startsWith("[")) {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) {
        return Array.from(
          new Set(
            parsed
              .map((item) => (typeof item === "string" ? item.trim() : ""))
              .filter(Boolean)
          )
        );
      }
    } catch {
      // Backward compatibility fallback to comma parser.
    }
  }

  return Array.from(
    new Set(
      value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean)
    )
  );
}
