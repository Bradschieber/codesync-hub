import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import { APP_URL } from '../../shared/appUrl.js';
import { resolveCaller, isAdmin, getUserProfileId } from '../../shared/guards.js';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { user, isService } = await resolveCaller(req, base44);
    if (!user && !isService) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const payload = await req.json().catch(() => ({}));
    const message_id = payload.message_id || payload.messageId || payload?.data?.id;
    if (!message_id) {
      return Response.json({ error: 'message_id is required' }, { status: 400 });
    }

    // Fetch the message from the database — never from the posted payload
    const message = await base44.asServiceRole.entities.Message
      .get(message_id)
      .catch((e) => (e.status === 404 ? null : Promise.reject(e)));
    if (!message) {
      return Response.json({ error: 'Message not found' }, { status: 404 });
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

    // Find the recipient's profile
    const profiles = await base44.asServiceRole.entities.UserProfile.filter({ id: message.recipient_id });
    if (!profiles || profiles.length === 0) {
      return Response.json({ error: 'Recipient profile not found' }, { status: 404 });
    }
    const profile = profiles[0];

    const senderName = message.sender_name || 'Someone';
    const subject = message.subject || 'a new message';
    const results = { email: null, sms: null };

    // Send email notification
    if (profile.notify_email !== false && profile.email) {
      await base44.asServiceRole.integrations.Core.SendEmail({
        to: profile.email,
        subject: `New Message on Stringed Collective: "${subject}"`,
        body: `Hi ${profile.first_name || profile.display_name || 'Builder'},\n\n${senderName} sent you a new message: "${subject}".\n\nLog in to your dashboard to read and reply:\n${APP_URL}\n\n— Stringed Collective`,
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
            Body: `Stringed Collective: ${senderName} sent you a new message: "${subject}". Log in to your dashboard to reply.`,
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