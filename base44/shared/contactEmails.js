/**
 * Server-side lookups for the email addresses we notify.
 * Always resolve addresses from stored records, never from a caller's payload.
 */

/** Loads a UserProfile by its id (the id stored in builder_id fields). */
export async function getProfile(base44, profileId) {
  if (!profileId) return null;
  const profiles = await base44.asServiceRole.entities.UserProfile.filter({ id: profileId });
  return profiles[0] || null;
}

/**
 * Resolves the account email for a builder profile id or a user id.
 * Prefers the UserProfile's email, then falls back to the account record.
 */
export async function getAccountEmail(base44, idOrProfileId) {
  if (!idOrProfileId) return null;
  const profile = await getProfile(base44, idOrProfileId);
  if (profile?.email) return profile.email;
  const accountId = profile?.user_id || idOrProfileId;
  const users = await base44.asServiceRole.entities.User.filter({ id: accountId });
  return users[0]?.email || null;
}

/** Builder display name from the profile record, with a safe fallback. */
export function builderDisplayName(profile, fallback) {
  return profile?.business_name || profile?.display_name || fallback || 'The builder';
}