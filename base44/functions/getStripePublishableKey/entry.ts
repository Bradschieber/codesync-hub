import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Public: every payment form asks for the Stripe publishable key here.
// A publishable key is meant to be public (it ships in the browser on every
// payment form), so this endpoint is open. The value comes from the Stripe
// key provisioned for the app; a value saved by an admin in Site Settings
// overrides it. It is never hard-coded in the app.
//
// Only a publishable key (pk_test_ / pk_live_) may ever leave this endpoint.
// If the configured value is anything else - a secret key, a malformed value -
// it is ignored rather than returned, so a secret can never reach the browser.
const isPublishableKey = (value) => typeof value === 'string' && /^pk_(test|live)_[A-Za-z0-9]+$/.test(value.trim());

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const { items } = await base44.asServiceRole.entities.PlatformSetting.filter(
      { config_key: 'default' },
      { limit: 1 }
    );

    const candidates = [
      items[0]?.stripe_publishable_key,
      process.env.STRIPE_PUBLISHABLE_KEY,
    ];

    const publishableKey = candidates.find(isPublishableKey)?.trim() || null;

    if (!publishableKey) {
      return Response.json({ error: 'Stripe publishable key is not configured' }, { status: 503 });
    }
    return Response.json({ publishableKey });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}