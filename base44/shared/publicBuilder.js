// Public-safe projections for anonymous storefront, catalog and bench surfaces.
// Everything a visitor may see about a builder, and nothing else: no email, phone,
// addresses, Stripe account details, onboarding state or admin notes.

export const PUBLIC_BUILDER_FIELDS = [
  "display_name",
  "business_name",
  "slug",
  "tag_line",
  "bio",
  "brand_story",
  "avatar_url",
  "card_photo_url",
  "banner_image_url",
  "logo_url",
  "media_urls",
  "custom_build_examples",
  "location",
  "specialties",
  "instrument_types_built",
  "years_experience",
  "total_instruments_built",
  "instruments_per_year",
  "typical_build_time",
  "musical_influences_loves",
  "musical_influences_artists",
  "musical_influences_in_builds",
  "deposit_required",
  "deposit_type",
  "deposit_percent",
  "deposit_fixed_amount",
  "deposit_refundable",
  "payment_schedule",
  "payment_methods",
  "pricing_notes",
  "warranty_policy",
  "warranty_duration",
  "warranty_coverage",
  "warranty_exclusions",
  "warranty_claim_process",
  "return_policy",
  "returns_accepted",
  "return_window_days",
  "return_condition",
  "return_restocking_fee_percent",
  "return_shipping_paid_by",
  "shipping_policy",
  "ships_domestically",
  "ships_internationally",
  "shipping_carriers",
  "shipping_insurance_included",
  "shipping_packaging",
  "shipping_timeline",
  "website_url",
  "facebook_url",
  "x_url",
  "instagram_url",
  "average_rating",
  "review_count",
  "is_featured",
  "featured_until_date",
  "is_verified",
  "founding_builder",
  "is_seller",
  "offers_stock_builds",
  "offers_custom_builds",
  "custom_build_description",
  "introduction_video_url",
  "introduction_video_title",
  "storefront_layout",
  "storefront_color_scheme",
  // Exposed so callers can see why a storefront is or is not public.
  "storefront_live",
];

// A storefront is public only once it is approved, switched live by an admin, and not hidden.
export function isPublicBuilder(profile) {
  return !!(
    profile &&
    profile.is_seller === true &&
    profile.is_approved === true &&
    profile.storefront_live === true &&
    profile.storefront_hidden !== true
  );
}

export function toPublicBuilder(profile, { isOwner = false, isAdmin = false } = {}) {
  const builder = { id: profile.id, created_date: profile.created_date };
  for (const field of PUBLIC_BUILDER_FIELDS) {
    if (profile[field] !== undefined) builder[field] = profile[field];
  }
  // The builder's name appears on the storefront only while they keep the setting on.
  const fullName = [profile.first_name, profile.last_name].filter(Boolean).join(" ").trim();
  if (fullName && profile.show_name_on_storefront !== false) builder.owner_name = fullName;
  builder.is_approved = isOwner || isAdmin ? profile.is_approved === true : true;
  builder.storefront_hidden = isOwner || isAdmin ? profile.storefront_hidden === true : false;
  // Custom build requests need an approved storefront and payments that can be collected
  builder.accepting_custom_requests = !!(
    profile.offers_custom_builds === true &&
    profile.is_seller === true &&
    profile.is_approved === true &&
    profile.storefront_live === true &&
    profile.storefront_hidden !== true &&
    profile.stripe_payouts_enabled === true &&
    profile.stripe_onboarding_status === 'complete'
  );
  if (isOwner) builder.is_owner = true;
  if (isAdmin) builder.is_admin = true;
  return builder;
}

// Only the words a visitor may read: never the reference's contact email or phone.
export function toPublicReference(reference) {
  return {
    id: reference.id,
    buyer_name: reference.buyer_name || null,
    quote: reference.quote || null,
    builder_id: reference.builder_id,
  };
}

export function toPublicBuildUpdate(update) {
  return {
    id: update.id,
    created_date: update.created_date,
    title: update.title,
    description: update.description,
    tag: update.tag,
    photo_urls: update.photo_urls || [],
    video_url: update.video_url || null,
    builder_id: update.builder_id,
    builder_name: update.builder_name,
    builder_location: update.builder_location,
    builder_avatar_url: update.builder_avatar_url,
    builder_slug: update.builder_slug,
  };
}

export function toPublicWorkshopPost(post) {
  return {
    id: post.id,
    created_date: post.created_date,
    builder_id: post.builder_id,
    builder_name: post.builder_name,
    photo_url: post.photo_url,
    caption: post.caption,
    tags: post.tags || [],
  };
}