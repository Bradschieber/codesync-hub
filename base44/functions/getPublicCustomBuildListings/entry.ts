import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { isPublicBuilder, toPublicBuilder } from '../../shared/publicBuilder.js';

// Public custom build listings: published listings only, and only from storefronts that are
// approved, switched live, not hidden, and still offering custom builds. Listing records are
// never readable directly by visitors, so this function is the only public door to them.

const PUBLIC_LISTING_FIELDS = [
  'builder_id',
  'builder_name',
  'listing_title',
  'instrument_type',
  'body_shape',
  'short_description',
  'image_urls',
  'contact_method',
  'consult_required',
  'can_get_instant_quote',
  'deposit_required',
  'deposit_amount',
  'payment_terms',
  'starting_price',
  'max_price',
  'estimated_build_time',
  'available_spec_options',
];

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const { builder_id, limit } = await req.json().catch(() => ({}));
    const size = Math.min(Math.max(Number(limit) || 100, 1), 200);
    const svc = base44.asServiceRole.entities;

    const profileQuery = {
      is_seller: true,
      is_approved: true,
      storefront_live: true,
      storefront_hidden: { $ne: true },
    };
    if (builder_id) profileQuery.id = builder_id;

    const { items: profiles } = await svc.UserProfile.filter(profileQuery, { limit: 500 });
    const visible = profiles.filter(
      (profile) => isPublicBuilder(profile) && profile.offers_custom_builds === true
    );

    if (!visible.length) return Response.json({ listings: [], builders: [] });

    const { items } = await svc.CustomBuildListing.filter(
      { is_published: true, builder_id: { $in: visible.map((profile) => profile.id) } },
      { sort: '-created_date', limit: size }
    );

    const listings = items.map((listing) => {
      const out = { id: listing.id, created_date: listing.created_date };
      for (const field of PUBLIC_LISTING_FIELDS) {
        if (listing[field] !== undefined) out[field] = listing[field];
      }
      return out;
    });

    return Response.json({ listings, builders: visible.map((profile) => toPublicBuilder(profile)) });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}