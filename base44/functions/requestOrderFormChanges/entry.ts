import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { escapeHtml, resolveCaller, isAdmin, isRecordId } from '../../shared/guards.js';
import { getAccountEmail } from '../../shared/contactEmails.js';

// Buyer asks the builder to revise a sent Custom Build Order Form.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const { user } = await resolveCaller(req, base44);
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const payload = await req.json().catch(() => ({}));
    const formId = payload?.formId;
    const message = typeof payload?.message === 'string' ? payload.message.trim() : '';
    if (!formId) return Response.json({ error: 'Missing formId' }, { status: 400 });
    if (!isRecordId(formId)) return Response.json({ error: 'Order form not found' }, { status: 404 });
    if (!message) return Response.json({ error: 'Please describe the changes you need.' }, { status: 400 });

    const sb = base44.asServiceRole;
    const forms = await sb.entities.CustomBuildOrderForm.filter({ id: formId });
    const form = forms[0];
    if (!form) return Response.json({ error: 'Order form not found' }, { status: 404 });

    // Only the buyer on this form (or an admin) may request changes
    if (form.buyer_id !== user.id && !isAdmin(user)) {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }
    if (form.status !== 'sent') {
      return Response.json({ error: 'This order form can no longer be changed.' }, { status: 400 });
    }

    const buyerName = user.full_name || form.buyer_name || 'The buyer';

    // Move the linked request back into discussion so the builder can revise
    if (form.custom_build_request_id) {
      const linked = await sb.entities.CustomBuildRequest.filter({ id: form.custom_build_request_id });
      if (linked.length) {
        await sb.entities.CustomBuildRequest.update(form.custom_build_request_id, {
          status: 'in_discussion',
        });
      }
    }

    await sb.entities.Message.create({
      sender_id: user.id,
      sender_name: buyerName,
      recipient_id: form.builder_id,
      recipient_name: form.builder_name,
      subject: 'Change Request on Order Form',
      body: message,
      thread_type: 'custom_build_request',
      linked_request_id: form.custom_build_request_id,
      thread_id: form.custom_build_request_id,
    });

    // Email the builder at the address on file (never one supplied by the browser)
    let emailSent = false;
    const builderEmail = await getAccountEmail(base44, form.builder_id);
    if (builderEmail) {
      try {
        await sb.integrations.Core.SendEmail({
          from_name: 'Stringed Collective',
          to: builderEmail,
          subject: `${buyerName} has requested changes to the Order Form`,
          body: `<div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 32px 24px; background: #FDFBF8; color: #1B2B4B;">
  <h2 style="font-size: 1.2rem; font-weight: 700; margin-bottom: 12px;">Order Form Change Request</h2>
  <p style="color: #4A5568; margin-bottom: 12px;"><strong>${escapeHtml(buyerName)}</strong> has reviewed your Custom Build Order Form and is requesting changes.</p>
  <blockquote style="border-left: 4px solid #9B1B30; padding-left: 16px; color: #5A5A5A; margin: 0 0 16px;">${escapeHtml(message)}</blockquote>
  <p style="color: #4A5568;">Log in to your Builder Dashboard to review the request and create a revised Order Form.</p>
  <p style="color: #9CA3AF; font-size: 0.8rem; margin-top: 32px; border-top: 1px solid #E5E7EB; padding-top: 16px;">- The Stringed Collective Team</p>
</div>`,
        });
        emailSent = true;
      } catch (mailError) {
        console.error('Order form change request email failed:', mailError);
      }
    }

    return Response.json({ success: true, emailSent });
  } catch (error) {
    console.error('requestOrderFormChanges error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}