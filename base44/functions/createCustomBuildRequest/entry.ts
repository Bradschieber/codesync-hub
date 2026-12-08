import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { resolveCaller, isRecordId } from '../../shared/guards.js';
import { prelaunchBlocks, prelaunchResponse } from '../../shared/prelaunch.js';

// Buyers may request a custom build only from a live storefront whose payments are ready.
const REQUEST_FIELDS = [
  'customer_name',
  'customer_email',
  'customer_phone',
  'build_type',
  'description',
  'budget_range',
  'timeline_preference',
  'customization_selections',
  'specifications',
  'listing_id',
];

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { user } = await resolveCaller(req, base44);
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    // Pre-launch: custom build requests are closed to everyone except admins.
    if (await prelaunchBlocks(base44, user)) return prelaunchResponse();

    const body = await req.json().catch(() => ({}));
    const builderId = body.builderId || body.builder_id;
    if (!isRecordId(builderId)) {
      return Response.json({ error: 'A builder is required' }, { status: 400 });
    }

    const profiles = await base44.asServiceRole.entities.UserProfile.filter({ id: builderId });
    const builder = profiles[0];
    if (!builder) return Response.json({ error: 'Builder not found' }, { status: 404 });

    if (builder.is_seller !== true || builder.is_approved !== true || builder.storefront_hidden === true) {
      return Response.json({ error: 'This builder is not accepting custom build requests yet.' }, { status: 400 });
    }
    if (builder.offers_custom_builds !== true) {
      return Response.json({ error: 'This builder is not offering custom builds right now.' }, { status: 400 });
    }
    if (!builder.stripe_payouts_enabled || builder.stripe_onboarding_status !== 'complete') {
      return Response.json({ error: 'This builder is not set up to accept payments yet, so custom build requests are closed.' }, { status: 400 });
    }

    const payload = {
      builder_id: builder.id,
      buyer_user_id: user.id,
      status: 'pending',
    };
    for (const field of REQUEST_FIELDS) {
      if (body[field] !== undefined && body[field] !== null && body[field] !== '') {
        payload[field] = body[field];
      }
    }
    if (!payload.description) {
      return Response.json({ error: 'Please describe the instrument you have in mind.' }, { status: 400 });
    }

    // Created as the caller, so the request belongs to the buyer who submitted it
    const created = await base44.entities.CustomBuildRequest.create(payload);
    return Response.json({ success: true, request: { id: created.id } });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});