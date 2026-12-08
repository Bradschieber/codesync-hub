import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { isPublicBuilder, toPublicBuilder } from '../../shared/publicBuilder.js';

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const { ids, featured, limit } = await req.json().catch(() => ({}));

    const query = { is_seller: true, is_approved: true, storefront_live: true, storefront_hidden: { $ne: true } };
    if (Array.isArray(ids) && ids.length > 0) query.id = { $in: ids.slice(0, 500) };
    if (featured === true) query.is_featured = true;

    const size = Math.min(Math.max(Number(limit) || 200, 1), 500);
    const { items } = await base44.asServiceRole.entities.UserProfile.filter(query, {
      sort: '-created_date',
      limit: size,
    });

    return Response.json({
      builders: items.filter(isPublicBuilder).map((profile) => toPublicBuilder(profile)),
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}