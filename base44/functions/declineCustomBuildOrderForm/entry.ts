import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

// Buyer declines a sent Custom Build Order Form.
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { formId, reason } = await req.json();
    if (!formId) return Response.json({ error: 'Missing formId' }, { status: 400 });

    const forms = await base44.asServiceRole.entities.CustomBuildOrderForm.filter({ id: formId });
    if (!forms.length) return Response.json({ error: 'Order form not found' }, { status: 404 });
    const form = forms[0];

    if (form.buyer_id !== user.id && user.role !== 'admin') {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }
    if (form.status !== 'sent') {
      return Response.json({ error: 'This order form can no longer be declined.' }, { status: 400 });
    }

    const declineData = {
      status: 'declined',
      declined_at: new Date().toISOString(),
    };
    if (reason && String(reason).trim()) declineData.buyer_decline_reason = String(reason).trim();

    await base44.asServiceRole.entities.CustomBuildOrderForm.update(formId, declineData);

    // The decline itself already succeeded — a linked-request update must never fail it.
    if (form.custom_build_request_id) {
      try {
        const linked = await base44.asServiceRole.entities.CustomBuildRequest.filter({
          id: form.custom_build_request_id,
        });
        if (linked.length) {
          await base44.asServiceRole.entities.CustomBuildRequest.update(form.custom_build_request_id, {
            status: 'order_form_declined_by_buyer',
          });
        }
      } catch (linkError) {
        console.error('Could not update linked custom build request:', linkError);
      }
    }

    return Response.json({ success: true });
  } catch (error) {
    console.error('declineCustomBuildOrderForm error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});