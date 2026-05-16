export const PRODUCT_INTEREST_OPTIONS = [
  "Sliding system",
  "Villa windows",
  "Apartment windows",
  "Hotel facade",
  "Showroom glazing",
  "Office windows"
] as const;

export const INQUIRY_SOURCE_OPTIONS = [
  "Referral",
  "Walk-in",
  "Website",
  "Social media",
  "Architect",
  "PMC"
] as const;

export const QUOTATION_STATUS_OPTIONS = ["draft", "sent", "approved", "rejected", "expired"] as const;

export const FOLLOWUP_TYPE_OPTIONS = ["follow_up", "call", "site_visit", "email", "whatsapp"] as const;

export const VISIT_ACTIVITY_OPTIONS = [
  "Measurement review",
  "Execution check",
  "Client discussion",
  "Material verification",
  "Quality inspection",
  "Issue resolution"
] as const;

export function isKnownOption(value: string | null | undefined, options: readonly string[]) {
  return Boolean(value && options.includes(value));
}
