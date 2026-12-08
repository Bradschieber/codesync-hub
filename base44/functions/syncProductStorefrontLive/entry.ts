import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

/**
 * Keeps Product.storefront_live equal to the builder's current switch.
 * Called by the "Sync Product Storefront Live" workflow on every product create.
 * The field is admin-writable only, so a builder cannot publish a product themselves.
 */
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') {
      return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    const { product_id } = await req.json().catch(() => ({}));
    if (!product_id) return Response.json({ error: 'product_id is required' }, { status: 400 });

    const sb = base44.asServiceRole.entities;
    const product = await sb.Product.get(product_id).catch(() => null);
    if (!product) return Response.json({ error: 'Product not found' }, { status: 404 });
    if (!product.builder_id) return Response.json({ synced: false });

    const profile = await sb.UserProfile.get(product.builder_id).catch(() => null);
    const live = profile?.storefront_live === true;

    if ((product.storefront_live === true) !== live) {
      await sb.Product.update(product_id, { storefront_live: live });
    }

    return Response.json({ synced: true, storefront_live: live });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}