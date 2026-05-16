export function normalizeFreeText(value: string | null | undefined) {
  if (!value) return "";
  return value
    .trim()
    .replace(/\s+/g, " ");
}

export function canonicalizeOption(value: string | null | undefined, options: readonly string[]) {
  const normalized = normalizeFreeText(value);
  if (!normalized) return "";
  const lower = normalized.toLowerCase();
  const hit = options.find((option) => option.toLowerCase() === lower);
  return hit ?? normalized;
}

export function toOptionalCanonicalOption(value: string | null | undefined, options: readonly string[]) {
  const canonical = canonicalizeOption(value, options);
  return canonical || undefined;
}
