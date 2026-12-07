import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

// Builder edits their own Custom Build Order Form — only while it is still a draft.
const EDITABLE_FIELDS = [
  'title', 'builder_note', 'build_summary', 'included_items', 'exclusions_assumptions',
  'specifications', 'reference_images', 'total_price', 'deposit_amount', 'final_balance',
  'estimated_build_timeline', 'payment_due_window_days', 'shipping_notes',
  'policy_deposit_summary', 'policy_return_summary', 'policy_warranty_summary',
  'builder_confirmed_at',
];

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { formId, updates } = await req.json();
    if (!formId || !updates || typeof updates !== 'object') {
      return Response.json({ error: 'Missing formId or updates' }, { status: 400 });
    }

    const forms = await base44.asServiceRole.entities.CustomBuildOrderForm.filter({ id: formId });
    if (!forms.length) return Response.json({ error: 'Order form not found' }, { status: 404 });
    const form = forms[0];

    const isAdmin = user.role === 'admin';
    const profiles = await base44.asServiceRole.entities.UserProfile.filter({ user_id: user.id });
    const profile = profiles[0];
    const isBuilder = !!profile && form.builder_id === profile.id;

    if (!isAdmin && !isBuilder) {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }
    if (form.status !== 'draft') {
      return Response.json({
        error: 'This order form has already been sent. Its prices and terms are locked.',
      }, { status: 400 });
    }

    const safeUpdates = Object.fromEntries(
      Object.entries(updates).filter(([k]) => EDITABLE_FIELDS.includes(k))
    );
    if (!Object.keys(safeUpdates).length) {
      return Response.json({ error: 'No permitted fields to update' }, { status: 400 });
    }

    const updated = await base44.asServiceRole.entities.CustomBuildOrderForm.update(formId, safeUpdates);
    return Response.json({ success: true, form: updated });
  } catch (error) {
    console.error('updateCustomBuildOrderForm error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});