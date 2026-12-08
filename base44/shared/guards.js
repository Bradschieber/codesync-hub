/**
 * Shared caller-verification and input-safety helpers for backend functions.
 */

/** Escapes a value for safe interpolation into email HTML. */
export function escapeHtml(value) {
  if (value === null || value === undefined) return "";
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * True when the platform itself invoked the function (workflow, automation or
 * another backend function). The platform injects this header; a browser call
 * carries only the end-user Authorization header.
 */
export function hasServiceAuth(req) {
  const header =
    req.headers.get("base44-service-authorization") ||
    req.headers.get("Base44-Service-Authorization");
  return typeof header === "string" && header.startsWith("Bearer ");
}

/**
 * True for a platform record id (24-char hex). A malformed id makes entity
 * queries throw instead of returning an empty result, so validate before querying.
 */
export function isRecordId(value) {
  return typeof value === "string" && /^[a-f0-9]{24}$/i.test(value);
}

/** Resolves the end-user caller (or null) plus whether this is a platform invocation. */
export async function resolveCaller(req, base44) {
  const user = await base44.auth.me().catch(() => null);
  return { user, isService: hasServiceAuth(req) };
}

export function isAdmin(user) {
  return !!user && user.role === "admin";
}

/** The UserProfile id that owns a user's builder account, used for builder ownership checks. */
export async function getUserProfileId(base44, userId) {
  if (!userId) return null;
  const profiles = await base44.asServiceRole.entities.UserProfile.filter({ user_id: userId });
  return profiles[0]?.id || null;
}

/** True when the user is the buyer or the builder on the given order. */
export async function isPartyToOrder(base44, order, user) {
  if (!order || !user) return false;
  if (order.user_id && order.user_id === user.id) return true;
  const profileId = await getUserProfileId(base44, user.id);
  return !!profileId && order.builder_id === profileId;
}

/**
 * True only for an absolute https URL that resolves to a public host:
 * no credentials, no bare hostnames, no loopback, private, link-local,
 * CGNAT, multicast or IPv6-literal addresses.
 */
export function isPublicHttpsUrl(raw) {
  if (typeof raw !== "string" || !raw.trim()) return false;
  let url;
  try {
    url = new URL(raw.trim());
  } catch {
    return false;
  }
  if (url.protocol !== "https:") return false;
  if (url.username || url.password) return false;

  const host = url.hostname.toLowerCase();
  if (!host) return false;
  if (host.startsWith("[") || host.includes(":")) return false; // IPv6 literal
  if (!host.includes(".")) return false; // bare hostnames are internal
  if (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host.endsWith(".lan") ||
    host.endsWith(".home.arpa")
  ) {
    return false;
  }

  const ipv4 = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4) {
    const a = Number(ipv4[1]);
    const b = Number(ipv4[2]);
    if (a === 0 || a === 10 || a === 127) return false;
    if (a === 169 && b === 254) return false; // link-local / cloud metadata
    if (a === 172 && b >= 16 && b <= 31) return false;
    if (a === 192 && b === 168) return false;
    if (a === 100 && b >= 64 && b <= 127) return false; // CGNAT
    if (a >= 224) return false; // multicast, reserved, broadcast
  }

  return true;
}