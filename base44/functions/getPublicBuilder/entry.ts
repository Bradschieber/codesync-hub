import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { isPublicBuilder, toPublicBuilder, toPublicReference } from '../../shared/publicBuilder.js';

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const { id, slug, with_references } = await req.json().catch(() => ({}));
    if (!id && !slug) return Response.json({ error: 'id or slug is required' }, { status: 400 });

    // Signed-out visitors get null here; the profile is read with the service role below.
    const user = await base44.auth.me().catch(() => null);
    const svc = base44.asServiceRole.entities;

    let profile = null;
    if (id) {
      profile = await svc.UserProfile.get(id).catch((e) => (e.status === 404 ? null : Promise.reject(e)));
    } else {
      const { items } = await svc.UserProfile.filter({ slug }, { limit: 1 });
      profile = items[0] || null;
    }
    if (!profile) return Response.json({ builder: null, references: [] });

    const isAdmin = user?.role === 'admin';
    const isOwner = !!(user && profile.user_id === user.id);
    // Unapproved or hidden storefronts stay closed to everyone but their owner and admins.
    if (!isPublicBuilder(profile) && !isAdmin && !isOwner) {
      return Response.json({ builder: null, references: [] });
    }

    let references = [];
    if (with_references === true) {
      const { items } = await svc.BuilderReference.filter(
        { builder_id: profile.id, status: 'verified' },
        { sort: '-created_date', limit: 50 }
      );
      references = items.map(toPublicReference);
    }

    return Response.json({ builder: toPublicBuilder(profile, { isOwner, isAdmin }), references });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}