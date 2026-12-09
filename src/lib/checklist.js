/**
 * Go-live checklist for builders.
 *
 * Everything the builder didn't finish in Part 1 / Part 2 of onboarding lives
 * here as a checklist item on the dashboard. Status is derived from the profile
 * itself (plus listing / reference counts and saved custom build options), so
 * there is a single source of truth shared by the dashboard card, the item pages,
 * and the admin view.
 */

export const REVIEW_TIMEFRAME = "1-2 business days";

const filled = (v) => v !== undefined && v !== null && String(v).trim() !== "";

/**
 * Payments state, read from the same Stripe fields everywhere in the app:
 * not_started (no Connect account yet), in_progress (account exists but Stripe
 * has not enabled both charges and payouts), connected (both enabled).
 */
export function paymentsStatus(profile) {
  if (!profile?.stripe_account_id) return "not_started";
  const connected =
    profile?.stripe_charges_enabled === true && profile?.stripe_payouts_enabled === true;
  return connected ? "connected" : "in_progress";
}

export function paymentsConnected(profile) {
  return paymentsStatus(profile) === "connected";
}

export function policiesDone(profile) {
  return !!(
    profile?.policies_confirmed_at ||
    filled(profile?.returns_accepted) ||
    filled(profile?.warranty_duration) ||
    filled(profile?.shipping_insurance_included)
  );
}

export function businessDetailsDone(profile) {
  const { custom } = sellingModes(profile);
  return (
    filled(profile?.years_experience) &&
    filled(profile?.instruments_per_year) &&
    (!custom || filled(profile?.typical_build_time)) &&
    filled(profile?.shipping_address_1) &&
    filled(profile?.shipping_postal_code)
  );
}

export function notificationsDone(profile) {
  return !!profile?.notification_prefs_saved_at;
}

export function photosDone(profile) {
  return filled(profile?.logo_url) && (profile?.media_urls?.length || 0) >= 3;
}

export function presenceDone(profile) {
  return (
    filled(profile?.website_url) ||
    filled(profile?.instagram_url) ||
    filled(profile?.facebook_url) ||
    filled(profile?.x_url)
  );
}

/** At least two sentences about the builder and their work. */
export function storyDone(profile) {
  const text = String(profile?.brand_story || profile?.bio || "").trim();
  if (!text) return false;
  const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 0);
  return sentences.length >= 2;
}

/** At least one photo on the storefront: a card photo or any gallery photo. */
export function atLeastOnePhotoDone(profile) {
  return filled(profile?.card_photo_url) || (profile?.media_urls?.length || 0) >= 1;
}

export function hasListing(profile, productCount = 0, customListingCount = 0) {
  return productCount > 0 || customListingCount > 0 || filled(profile?.custom_build_description);
}

/** Which selling modes the builder selected. Legacy records default to stock only. */
export function sellingModes(profile) {
  const stock = profile?.offers_stock_builds === true;
  const custom = profile?.offers_custom_builds === true;
  if (!stock && !custom) return { stock: true, custom: false };
  return { stock, custom };
}

/** The dashboard card shows until the storefront is approved AND payments are connected. */
export function checklistVisible(profile) {
  return !(profile?.is_approved && paymentsConnected(profile));
}

/** Payments can be connected at any point - before or after submitting for review. */
export function paymentsItemVisible() {
  return true;
}

const LISTING_LINK = { label: "Add a listing", to: "/DashboardProducts" };
const OPTIONS_LINK = { label: "Set my options", to: "/BuilderChecklistItem?item=options" };

/** The required "build" item, worded for the builder's selling modes. */
function buildItem(profile, { productCount, specsSaved }) {
  const { stock, custom } = sellingModes(profile);
  const listingDone = productCount > 0;

  if (stock && custom) {
    return {
      key: "build",
      title: "Add a listing or set your custom build options",
      desc: "At least one is needed to go live.",
      done: listingDone || specsSaved,
      links: [LISTING_LINK, OPTIONS_LINK],
      nudge: listingDone && !specsSaved
        ? "You also offer custom builds. Set those up anytime."
        : specsSaved && !listingDone
          ? "You also offer stock builds. Add a listing anytime."
          : null,
    };
  }

  if (custom) {
    return {
      key: "build",
      title: "Set your custom build options",
      desc: "Choose what you offer so buyers can request quotes.",
      time: "About 10 minutes",
      done: specsSaved,
      links: [OPTIONS_LINK],
    };
  }

  return {
    key: "build",
    title: "Add your first listing",
    desc: "Buyers need at least one instrument to explore.",
    time: "About 10 minutes",
    done: listingDone,
    links: [LISTING_LINK],
  };
}

export function buildChecklist(profile, { referenceCount = 0, productCount = 0, specsSaved = false } = {}) {
  const required = [
    {
      key: "policies",
      title: "Shop policies",
      desc: "Returns, warranty, and shipping. Mostly picking from a list.",
      time: "About 5 minutes",
      done: policiesDone(profile),
    },
    {
      key: "business",
      title: "Business and shipping details",
      desc: sellingModes(profile).custom
        ? "Years building, instruments per year, typical build time, and your ship-from address."
        : "Years building, instruments per year, and your ship-from address.",
      time: "About 3 minutes",
      done: businessDetailsDone(profile),
    },
    {
      key: "references",
      title: "References",
      desc: "From past buyers, or a builder, teacher or shop who knows your work.",
      time: "About 5 minutes",
      done: referenceCount > 0,
    },
    {
      key: "notifications",
      title: "Notification preferences",
      desc: "How you want to hear about messages, quote requests, and orders.",
      time: "About 1 minute",
      done: notificationsDone(profile),
    },
    {
      key: "story",
      title: "Your story",
      desc: "At least two sentences about you and your work.",
      time: "About 5 minutes",
      done: storyDone(profile),
    },
    {
      key: "photo",
      title: "At least one photo",
      desc: "A finished instrument, your bench, or a build in progress.",
      time: "About 2 minutes",
      done: atLeastOnePhotoDone(profile),
      to: "/BuilderChecklistItem?item=photos",
    },
    buildItem(profile, { productCount, specsSaved }),
  ];

  const optional = [
    {
      key: "photos",
      title: "Your logo and full gallery",
      desc: "A logo and a fuller workshop gallery. Optional, but storefronts with more photos earn more trust.",
      time: "About 5 minutes",
      done: photosDone(profile),
    },
    {
      key: "presence",
      title: "Online presence",
      desc: "Your website and social media links.",
      time: "About 2 minutes",
      done: presenceDone(profile),
    },
  ];

  // Story and photos only gate new submissions. A builder who already submitted or
  // was approved keeps that status: the items still show as to-dos, but never count
  // against an existing storefront.
  const alreadySubmitted = !!(profile?.onboarding_submitted_at || profile?.is_approved);
  const counted = alreadySubmitted
    ? required.filter((i) => i.key !== "story" && i.key !== "photo")
    : required;
  const requiredDone = counted.filter((i) => i.done).length;
  const withNotes = alreadySubmitted
    ? required.map((i) => (i.key === "story" || i.key === "photo")
        ? { ...i, note: "New requirement. Add it when you can - your storefront stays as it is." }
        : i)
    : required;

  return {
    required: withNotes,
    optional,
    requiredDone,
    requiredTotal: counted.length,
    readyToSubmit: requiredDone === counted.length,
  };
}

/** Compact status row for the admin approval queue. */
export function adminChecklistSummary(profile, referenceCount = 0) {
  return [
    { label: "Policies", done: policiesDone(profile) },
    { label: "Details", done: businessDetailsDone(profile) },
    { label: "References", done: referenceCount > 0 },
    { label: "Notifications", done: notificationsDone(profile) },
    { label: "Story", done: storyDone(profile) },
    { label: "Photos", done: atLeastOnePhotoDone(profile) },
    { label: "Submitted", done: !!profile?.onboarding_submitted_at },
    { label: "Payments", done: paymentsConnected(profile) },
  ];
}