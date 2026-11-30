/**
 * Go-live checklist for builders.
 *
 * Everything the builder didn't finish in Part 1 / Part 2 of onboarding lives
 * here as a checklist item on the dashboard. Status is derived from the profile
 * itself (plus listing and reference counts), so there is a single source of
 * truth shared by the dashboard card, the item pages, and the admin view.
 */

export const REVIEW_TIMEFRAME = "1-2 business days";

const filled = (v) => v !== undefined && v !== null && String(v).trim() !== "";

export function paymentsConnected(profile) {
  return profile?.stripe_onboarding_status === "complete";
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
  return (
    filled(profile?.years_experience) &&
    filled(profile?.instruments_per_year) &&
    filled(profile?.typical_build_time) &&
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

export function hasListing(profile, productCount = 0, customListingCount = 0) {
  return productCount > 0 || customListingCount > 0 || filled(profile?.custom_build_description);
}

/** The dashboard card shows until the storefront is approved AND payments are connected. */
export function checklistVisible(profile) {
  return !(profile?.is_approved && paymentsConnected(profile));
}

/** Payments come after submitting for review (or once an admin approves early). */
export function paymentsItemVisible(profile) {
  return !!profile?.onboarding_submitted_at || !!profile?.is_approved;
}

export function buildChecklist(profile, { referenceCount = 0, productCount = 0, customListingCount = 0 } = {}) {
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
      desc: "Years building, instruments per year, typical build time, and your ship-from address.",
      time: "About 3 minutes",
      done: businessDetailsDone(profile),
    },
    {
      key: "references",
      title: "References",
      desc: "Builders or customers who can vouch for your work.",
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
  ];

  const optional = [
    {
      key: "photos",
      title: "Add more photos",
      desc: "Your logo and a fuller workshop gallery. Optional, but storefronts with more photos earn more trust.",
      time: "About 5 minutes",
      done: photosDone(profile),
    },
    ...(hasListing(profile, productCount, customListingCount)
      ? []
      : [
          {
            key: "build",
            title: "Add a build",
            desc: "Storefronts with at least one build get far more attention.",
            done: false,
          },
        ]),
    {
      key: "presence",
      title: "Online presence",
      desc: "Your website and social media links.",
      time: "About 2 minutes",
      done: presenceDone(profile),
    },
  ];

  const requiredDone = required.filter((i) => i.done).length;

  return {
    required,
    optional,
    requiredDone,
    requiredTotal: required.length,
    readyToSubmit: requiredDone === required.length,
  };
}

/** Compact status row for the admin approval queue. */
export function adminChecklistSummary(profile, referenceCount = 0) {
  return [
    { label: "Policies", done: policiesDone(profile) },
    { label: "Details", done: businessDetailsDone(profile) },
    { label: "References", done: referenceCount > 0 },
    { label: "Notifications", done: notificationsDone(profile) },
    { label: "Submitted", done: !!profile?.onboarding_submitted_at },
    { label: "Payments", done: paymentsConnected(profile) },
  ];
}