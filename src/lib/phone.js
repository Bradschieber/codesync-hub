/**
 * Builders type phone numbers however they like - (630) 204-4451,
 * 630-204-4451, 6302044451, +1 630 204 4451 - and we convert to E.164
 * behind the scenes before saving or texting.
 */
export function normalizePhoneToE164(input) {
  if (!input) return "";
  const raw = String(input).trim();
  if (raw.startsWith("+")) {
    const digits = raw.slice(1).replace(/\D/g, "");
    return digits ? `+${digits}` : "";
  }
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length === 11 && digits.startsWith("1")) return `+${digits}`;
  return digits ? `+${digits}` : "";
}

export function isValidPhoneE164(value) {
  return /^\+[1-9]\d{7,14}$/.test(value || "");
}