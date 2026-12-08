import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { escapeHtml, resolveCaller, isAdmin, getUserProfileId, isRecordId } from '../../shared/guards.js';
import { getProfile, getAccountEmail, builderDisplayName } from '../../shared/contactEmails.js';

// Builder replies in a custom build request thread and notifies the buyer.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const { user } = await resolveCaller(req, base44);
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const payload = await req.json().catch(() => ({}));
    const requestId = payload?.requestId;
    const body = typeof payload?.body === 'string' ? payload.body.trim() : '';
    if (!requestId) return Response.json({ error: 'Missing requestId' }, { status: 400 });
    if (!isRecordId(requestId)) return Response.json({ error: 'Request not found' }, { status: 404 });
    if (!body) return Response.json({ error: 'Message is empty.' }, { status: 400 });

    const sb = base44.asServiceRole;
    const requests = await sb.entities.CustomBuildRequest.filter({ id: requestId });
    const request = requests[0];
    if (!request) return Response.json({ error: 'Request not found' }, { status: 404 });

    // Only the builder the request was sent to (or an admin) may post as the builder
    if (!isAdmin(user)) {
      const myProfileId = user.data?.builder_profile_id || (await getUserProfileId(base44, user.id));
      if (!myProfileId || request.builder_id !== myProfileId) {
        return Response.json({ error: 'Forbidden' }, { status: 403 });
      }
    }

    const profile = await getProfile(base44, request.builder_id);
    const builderName = builderDisplayName(profile, request.builder_name);

    // The builder's first message moves a pending request into discussion
    const prior = await sb.entities.Message.filter({
      linked_request_id: requestId,
      sender_id: request.builder_id,
    });
    let statusUpdated = null;
    if (prior.length === 0 && request.status === 'pending') {
      await sb.entities.CustomBuildRequest.update(requestId, { status: 'in_discussion' });
      statusUpdated = 'in_discussion';
    }

    const message = await sb.entities.Message.create({
      sender_id: request.builder_id,
      sender_name: builderName,
      recipient_id: request.buyer_user_id || request.customer_email,
      recipient_name: request.customer_name,
      subject: `Custom Build: ${request.build_type || 'Your Request'}`,
      body,
      thread_type: 'custom_build_request',
      linked_request_id: requestId,
      thread_id: requestId,
    });

    let emailSent = false;
    const buyerEmail =
      (await getAccountEmail(base44, request.buyer_user_id)) || request.customer_email || null;
    if (buyerEmail) {
      try {
        await sb.integrations.Core.SendEmail({
          from_name: 'Stringed Collective',
          to: buyerEmail,
          subject: `Message from ${builderName} - Custom Build Discussion`,
          body: `<div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 32px 24px; background: #FDFBF8; color: #1B2B4B;">
  <div style="margin-bottom: 20px;"><span style="font-weight: 700;">Stringed</span><span style="letter-spacing: 0.1em;"> Collective</span></div>
  <h2 style="font-size: 1.2rem; font-weight: 700; margin-bottom: 12px;">Message from ${escapeHtml(builderName)}</h2>
  <p style="color: #4A5568; margin-bottom: 12px;">Hi ${escapeHtml(request.customer_name || 'there')},</p>
  <div style="background: #F9E5E8; border-left: 4px solid #9B1B30; padding: 16px; border-radius: 4px; margin-bottom: 20px;">
    <p style="margin: 0; color: #1A1A1A;">${escapeHtml(body)}</p>
  </div>
  <p style="color: #4A5568; font-size: 0.9rem;">Log in to your Stringed Collective account to view your custom build request and reply through the platform.</p>
  <p style="color: #9CA3AF; font-size: 0.8rem; margin-top: 32px; border-top: 1px solid #E5E7EB; padding-top: 16px;">- The Stringed Collective Team</p>
</div>`,
        });
        emailSent = true;
      } catch (mailError) {
        console.error('Builder request message email failed:', mailError);
      }
    }

    return Response.json({ success: true, message, statusUpdated, emailSent });
  } catch (error) {
    console.error('sendBuilderRequestMessage error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}