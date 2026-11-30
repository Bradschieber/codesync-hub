/**
 * Custom build options ("My Specifications").
 *
 * Shared by the builder dashboard and Builder Onboarding Part 2 so both read and
 * write the same custom-build record. A builder's offered options live in
 * `available_spec_options` on their first CustomBuildListing.
 */

export function hasSpecOptions(listing) {
  const opts = listing?.available_spec_options || {};
  return Object.values(opts).some((v) => {
    if (Array.isArray(v)) return v.length > 0;
    if (typeof v === "string") return v.trim() !== "";
    // Multiselect fields are stored as { options: [...], notes: "..." }
    if (v && typeof v === "object") {
      return (v.options?.length || 0) > 0 || (v.notes || "").trim() !== "";
    }
    return false;
  });
}

export async function loadSpecListing(base44, builderId) {
  if (!builderId) return null;
  const listings = await base44.entities.CustomBuildListing.filter({ builder_id: builderId }, "-created_date", 1);
  return listings[0] || null;
}

export async function saveBuildOptions(base44, profile, specOptions) {
  const listing = await loadSpecListing(base44, profile.id);
  const data = {
    builder_id: profile.id,
    builder_name: profile.business_name || profile.display_name,
    available_spec_options: specOptions,
    is_published: true,
  };
  if (listing) return await base44.entities.CustomBuildListing.update(listing.id, data);
  return await base44.entities.CustomBuildListing.create(data);
}