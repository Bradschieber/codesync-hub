import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Admin-only: saves the Stripe publishable key every payment form uses.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') {
      return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    const { publishable_key } = await req.json().catch(() => ({}));
    const key = typeof publishable_key === 'string' ? publishable_key.trim() : '';
    if (!/^pk_(test|live)_[A-Za-z0-9]+$/.test(key)) {
      return Response.json(
        { error: 'That does not look like a Stripe publishable key. It starts with pk_test_ or pk_live_.' },
        { status: 400 }
      );
    }

    const sb = base44.asServiceRole.entities;
    const { items } = await sb.PlatformSetting.filter({ config_key: 'default' }, { limit: 1 });
    const setting = items[0]
      ? await sb.PlatformSetting.update(items[0].id, { stripe_publishable_key: key })
      : await sb.PlatformSetting.create({ config_key: 'default', stripe_publishable_key: key });

    return Response.json({ stripe_publishable_key: setting.stripe_publishable_key });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}