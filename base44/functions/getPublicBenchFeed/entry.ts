import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { toPublicBuildUpdate, toPublicWorkshopPost } from '../../shared/publicBuilder.js';

// Public "From The Bench" feed: only posts marked public, from storefronts that are
// live, and never a buyer's email, buyer id or order id.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const { builder_id, limit, include } = await req.json().catch(() => ({}));
    const size = Math.min(Math.max(Number(limit) || 50, 1), 200);
    const svc = base44.asServiceRole.entities;

    // Only posts from storefronts that are approved, switched live and not hidden.
    const { items: sellerProfiles } = await svc.UserProfile.filter(
      { is_seller: true },
      { limit: 500 }
    );
    const visible = new Set(
      sellerProfiles
        .filter((profile) =>
          profile.is_approved === true &&
          profile.storefront_live === true &&
          profile.storefront_hidden !== true
        )
        .map((profile) => profile.id)
    );

    const query = { is_public: true };
    if (builder_id) query.builder_id = builder_id;

    const wantUpdates = include !== 'posts';
    const wantPosts = include !== 'updates';
    const [updates, posts] = await Promise.all([
      wantUpdates ? svc.BuildUpdate.filter(query, { sort: '-created_date', limit: size }) : { items: [] },
      wantPosts ? svc.WorkshopPost.filter(query, { sort: '-created_date', limit: size }) : { items: [] },
    ]);

    return Response.json({
      updates: updates.items.filter((u) => visible.has(u.builder_id)).map(toPublicBuildUpdate),
      posts: posts.items.filter((p) => visible.has(p.builder_id)).map(toPublicWorkshopPost),
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}