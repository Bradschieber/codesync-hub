import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

/**
 * Admin-only: flips a builder's storefront live switch and mirrors the new
 * value onto every one of their products, so the public access rule follows.
 */
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') {
      return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    const { profile_id, storefront_live } = await req.json().catch(() => ({}));
    if (!profile_id) return Response.json({ error: 'profile_id is required' }, { status: 400 });
    const live = storefront_live === true;

    const sb = base44.asServiceRole.entities;
    const profile = await sb.UserProfile.get(profile_id).catch(() => null);
    if (!profile) return Response.json({ error: 'Builder not found' }, { status: 404 });

    // A storefront may only go public once it has been reviewed and approved.
    if (live && profile.is_approved !== true) {
      return Response.json(
        { error: 'Approve this builder before switching their storefront live' },
        { status: 400 }
      );
    }

    await sb.UserProfile.update(profile_id, { storefront_live: live });

    // Only products still out of step are matched, so the update always progresses.
    for (let pass = 0; pass < 5; pass++) {
      const result = await sb.Product.updateMany(
        { builder_id: profile_id, storefront_live: { $ne: live } },
        { $set: { storefront_live: live } }
      );
      if (!result?.has_more) break;
    }

    return Response.json({ profile_id, storefront_live: live });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}