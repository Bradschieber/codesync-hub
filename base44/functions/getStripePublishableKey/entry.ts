import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Public: every payment form asks for the Stripe publishable key here.
// A publishable key is meant to be public (it ships in the browser on every
// payment form), so this endpoint is open; the value itself is admin-managed
// in Site Settings and never hard-coded in the app.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const { items } = await base44.asServiceRole.entities.PlatformSetting.filter(
      { config_key: 'default' },
      { limit: 1 }
    );
    const publishableKey = items[0]?.stripe_publishable_key || null;
    if (!publishableKey) {
      return Response.json({ error: 'Stripe publishable key is not configured' }, { status: 503 });
    }
    return Response.json({ publishableKey });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}