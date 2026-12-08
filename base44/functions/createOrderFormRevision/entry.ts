import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { resolveCaller, isAdmin, isRecordId } from '../../shared/guards.js';

// Builder starts a new version of a sent Custom Build Order Form.
// The old version is superseded (no longer acceptable) and a draft copy is returned.
const COPY_FIELDS = [
  'title', 'builder_note', 'build_summary', 'included_items', 'exclusions_assumptions',
  'specifications', 'reference_images', 'total_price', 'deposit_amount', 'final_balance',
  'estimated_build_timeline', 'payment_due_window_days', 'shipping_notes',
  'policy_deposit_summary', 'policy_return_summary', 'policy_warranty_summary',
];

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const { user } = await resolveCaller(req, base44);
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const payload = await req.json().catch(() => ({}));
    const formId = payload?.formId;
    if (!formId) return Response.json({ error: 'Missing formId' }, { status: 400 });
    if (!isRecordId(formId)) return Response.json({ error: 'Order form not found' }, { status: 404 });

    const sb = base44.asServiceRole;
    const forms = await sb.entities.CustomBuildOrderForm.filter({ id: formId });
    const form = forms[0];
    if (!form) return Response.json({ error: 'Order form not found' }, { status: 404 });

    // Only the builder on this request (or an admin) may revise it
    let builderProfileId = user.data?.builder_profile_id;
    if (!builderProfileId) {
      const profiles = await sb.entities.UserProfile.filter({ user_id: user.id });
      builderProfileId = profiles[0]?.id;
    }
    if (form.builder_id !== builderProfileId && !isAdmin(user)) {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    // A draft is already editable — hand it back rather than creating another version
    if (form.status === 'draft') {
      return Response.json({ success: true, created: false, form });
    }

    // One open revision per request
    const siblings = form.custom_build_request_id
      ? await sb.entities.CustomBuildOrderForm.filter({ custom_build_request_id: form.custom_build_request_id })
      : [];
    const existingDraft = siblings.find(f => f.status === 'draft');

    // A replaced version opens the current one instead of failing
    if (form.status === 'superseded') {
      const current = existingDraft || siblings
        .filter(f => f.status !== 'superseded')
        .sort((a, b) => new Date(b.created_date) - new Date(a.created_date))[0];
      if (current) return Response.json({ success: true, created: false, form: current });
      return Response.json({ error: 'This order form has already been replaced.' }, { status: 400 });
    }

    if (form.status !== 'sent') {
      return Response.json({ error: 'Only a sent order form can be revised.' }, { status: 400 });
    }

    if (existingDraft) {
      return Response.json({ success: true, created: false, form: existingDraft });
    }

    const copy = {
      custom_build_request_id: form.custom_build_request_id,
      builder_id: form.builder_id,
      builder_name: form.builder_name,
      buyer_id: form.buyer_id,
      buyer_name: form.buyer_name,
      buyer_email: form.buyer_email,
      status: 'draft',
      version_number: (form.version_number || 1) + 1,
    };
    for (const field of COPY_FIELDS) {
      if (form[field] !== undefined) copy[field] = form[field];
    }

    const created = await sb.entities.CustomBuildOrderForm.create(copy);

    // The buyer can no longer accept the previous version
    await sb.entities.CustomBuildOrderForm.update(form.id, { status: 'superseded' });

    if (form.custom_build_request_id) {
      try {
        await sb.entities.CustomBuildRequest.update(form.custom_build_request_id, {
          status: 'in_discussion',
        });
      } catch (linkError) {
        console.error('Could not update linked custom build request:', linkError);
      }
    }

    return Response.json({ success: true, created: true, form: created });
  } catch (error) {
    console.error('createOrderFormRevision error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}