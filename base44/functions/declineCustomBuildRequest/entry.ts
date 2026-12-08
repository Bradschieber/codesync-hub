import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { escapeHtml, resolveCaller, isAdmin, getUserProfileId, isRecordId } from '../../shared/guards.js';
import { getProfile, getAccountEmail, builderDisplayName } from '../../shared/contactEmails.js';

// Builder declines a custom build request from a buyer.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const { user } = await resolveCaller(req, base44);
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const payload = await req.json().catch(() => ({}));
    const requestId = payload?.requestId;
    const reason = typeof payload?.reason === 'string' ? payload.reason.trim() : '';
    if (!requestId) return Response.json({ error: 'Missing requestId' }, { status: 400 });
    if (!isRecordId(requestId)) return Response.json({ error: 'Request not found' }, { status: 404 });

    const sb = base44.asServiceRole;
    const requests = await sb.entities.CustomBuildRequest.filter({ id: requestId });
    const request = requests[0];
    if (!request) return Response.json({ error: 'Request not found' }, { status: 404 });

    // Only the builder the request was sent to (or an admin) may decline it
    if (!isAdmin(user)) {
      const myProfileId = user.data?.builder_profile_id || (await getUserProfileId(base44, user.id));
      if (!myProfileId || request.builder_id !== myProfileId) {
        return Response.json({ error: 'Forbidden' }, { status: 403 });
      }
    }

    if (request.status === 'declined_by_builder') {
      return Response.json({ error: 'This request has already been declined.' }, { status: 400 });
    }
    if (request.status === 'converted_to_order') {
      return Response.json({ error: 'This request is already an order.' }, { status: 400 });
    }

    const update = { status: 'declined_by_builder' };
    if (reason) update.builder_response = reason;
    await sb.entities.CustomBuildRequest.update(requestId, update);

    const profile = await getProfile(base44, request.builder_id);
    const builderName = builderDisplayName(profile, request.builder_name);
    const customerName = request.customer_name || 'there';

    let emailSent = false;
    const buyerEmail =
      (await getAccountEmail(base44, request.buyer_user_id)) || request.customer_email || null;
    if (buyerEmail) {
      try {
        await sb.integrations.Core.SendEmail({
          from_name: 'Stringed Collective',
          to: buyerEmail,
          subject: `Update on your custom build request - ${builderName}`,
          body: `<div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 32px 24px; background: #FDFBF8; color: #1B2B4B;">
  <div style="margin-bottom: 20px;">
    <span style="font-size: 1.1rem; font-weight: 700;">Stringed</span>
    <span style="font-size: 1.1rem; font-weight: 400; letter-spacing: 0.1em;"> Collective</span>
  </div>
  <h2 style="font-size: 1.3rem; font-weight: 700; margin-bottom: 12px;">Update on Your Custom Build Request</h2>
  <p style="color: #4A5568; margin-bottom: 12px;">Hi ${escapeHtml(customerName)},</p>
  <p style="color: #4A5568; margin-bottom: 12px;">Thank you for reaching out to <strong>${escapeHtml(builderName)}</strong>. Unfortunately, they are unable to take on your custom build request at this time.</p>
  ${reason ? `<div style="background: #F9E5E8; border: 1px solid #E3E0D8; border-radius: 8px; padding: 16px; margin-bottom: 20px;"><p style="margin: 0; font-style: italic; color: #5A5A5A;">"${escapeHtml(reason)}"</p></div>` : ''}
  <p style="color: #4A5568;">We encourage you to explore other talented builders on Stringed Collective who may be a great fit for your project.</p>
  <p style="color: #9CA3AF; font-size: 0.8rem; margin-top: 32px; border-top: 1px solid #E5E7EB; padding-top: 16px;">- The Stringed Collective Team</p>
</div>`,
        });
        emailSent = true;
      } catch (mailError) {
        console.error('Decline request email failed:', mailError);
      }
    }

    return Response.json({ success: true, emailSent });
  } catch (error) {
    console.error('declineCustomBuildRequest error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}