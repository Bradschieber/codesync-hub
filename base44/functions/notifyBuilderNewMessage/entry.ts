import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import { APP_URL } from '../../shared/appUrl.js';
import { resolveCaller, isAdmin, getUserProfileId } from '../../shared/guards.js';
const MESSAGES_URL = `${APP_URL}/Messages`;

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { user, isService } = await resolveCaller(req, base44);
    if (!user && !isService) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const payload = await req.json().catch(() => ({}));

    // Only handle create events
    if (payload?.event?.type !== 'create') {
      return Response.json({ skipped: true });
    }

    // The payload is only a key: load the message itself from the database
    const messageId = payload?.event?.entity_id || payload?.data?.id || payload?.message_id;
    if (!messageId) {
      return Response.json({ skipped: true, reason: 'No message id in payload' });
    }

    const messages = await base44.asServiceRole.entities.Message.filter({ id: messageId });
    const message = messages[0];
    if (!message || !message.recipient_id) {
      return Response.json({ skipped: true, reason: 'Message not found' });
    }

    // Only a participant in the conversation, an admin or the platform may notify
    if (!isService && !isAdmin(user)) {
      const profileId = await getUserProfileId(base44, user.id);
      const isParty =
        message.sender_id === user.id ||
        message.recipient_id === user.id ||
        (!!profileId && (message.sender_id === profileId || message.recipient_id === profileId));
      if (!isParty) {
        return Response.json({ error: 'Forbidden' }, { status: 403 });
      }
    }

    // The recipient may be addressed by user id or by builder profile id
    let profiles = await base44.asServiceRole.entities.UserProfile.filter({ user_id: message.recipient_id });
    if (!profiles || profiles.length === 0) {
      profiles = await base44.asServiceRole.entities.UserProfile.filter({ id: message.recipient_id });
    }
    if (!profiles || profiles.length === 0) {
      return Response.json({ skipped: true, reason: 'Recipient profile not found' });
    }
    const profile = profiles[0];

    const senderName = message.sender_name || 'Someone';
    const subject = message.subject || 'a new message';
    const results = { email: null, sms: null };

    // Send email notification
    if (profile.notify_email !== false && profile.email) {
      await base44.asServiceRole.integrations.Core.SendEmail({
        to: profile.email,
        subject: `New Message: "${subject}"`,
        body: `Hi ${profile.first_name || profile.display_name || 'Builder'},\n\n${senderName} sent you a new message on Stringed Collective:\n\nSubject: "${subject}"\n\nRead and reply here: ${MESSAGES_URL}\n\n— Stringed Collective`,
      });
      results.email = 'sent';
    }

    // Send SMS notification via Twilio
    if (profile.notify_sms && profile.notification_phone) {
      const accountSid = Deno.env.get('TWILIO_ACCOUNT_SID');
      const authToken = Deno.env.get('TWILIO_AUTH_TOKEN');
      const fromNumber = Deno.env.get('TWILIO_PHONE_NUMBER');

      const twilioRes = await fetch(
        `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`,
        {
          method: 'POST',
          headers: {
            'Authorization': 'Basic ' + btoa(`${accountSid}:${authToken}`),
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: new URLSearchParams({
            From: fromNumber,
            To: profile.notification_phone,
            Body: `Stringed Collective: ${senderName} sent you a new message: "${subject}". Log in to reply.`,
          }),
        }
      );
      const twilioData = await twilioRes.json();
      results.sms = twilioData.sid ? 'sent' : twilioData.message;
    }

    return Response.json({ success: true, results });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});