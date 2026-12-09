import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import Stripe from 'npm:stripe@14.21.0';
import { deriveStripeStatus, profileFieldsFromAccount, requirementSummary } from '../../shared/stripeStatus.js';

/**
 * Pulls the caller's own Stripe Connect account and saves its real state.
 * Lets the dashboard and the payments screen stay correct even when the
 * account.updated webhook is delayed or not delivered.
 */
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const sb = base44.asServiceRole;
    const profiles = await sb.entities.UserProfile.filter({ user_id: user.id });
    const profile = profiles[0];
    if (!profile) return Response.json({ error: 'Builder profile not found' }, { status: 404 });

    if (!profile.stripe_account_id) {
      return Response.json({
        status: 'not_started',
        fields: {},
        requirements: { currently_due: [], past_due: [], disabled_reason: null },
        account_id: null,
      });
    }

    const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'), { apiVersion: '2023-10-16' });
    const account = await stripe.accounts.retrieve(profile.stripe_account_id);

    const fields = profileFieldsFromAccount(account);
    await sb.entities.UserProfile.update(profile.id, fields);

    return Response.json({
      status: deriveStripeStatus(account).status,
      fields,
      requirements: requirementSummary(account),
      account_id: profile.stripe_account_id,
    });
  } catch (error) {
    console.error('syncStripeAccountStatus error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
}