import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { normalizePhoneToE164, isValidE164, sendSms } from '../../shared/sms.js';

/**
 * Sends the one-time welcome text when a builder opts in to SMS notifications.
 * The number is normalized to E.164 behind the scenes, and the send is recorded
 * on the profile so a builder only ever gets the welcome once.
 */
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const payload = await req.json().catch(() => ({}));

    const phone = normalizePhoneToE164(payload?.phone);
    if (!isValidE164(phone)) {
      return Response.json({ success: false, reason: 'invalid_phone' });
    }

    const profiles = await base44.asServiceRole.entities.UserProfile.filter({ user_id: user.id });
    const profile = profiles?.[0];
    if (!profile) {
      return Response.json({ success: false, reason: 'no_profile' });
    }
    if (profile.sms_welcome_sent_at) {
      return Response.json({ success: true, already_sent: true, phone });
    }

    const firstName = (payload?.first_name || profile.first_name || profile.display_name || 'there').trim();
    const shopName = (payload?.shop_name || profile.business_name || 'your shop').trim();

    const text = `Welcome to Stringed Collective, ${firstName}! You'll get texts here about buyer messages, quote requests, and orders for ${shopName}. Msg frequency varies, msg & data rates may apply. Reply HELP for help, STOP to opt out.`;

    const result = await sendSms(phone, text);
    if (!result.ok) {
      return Response.json({ success: false, reason: 'send_failed' });
    }

    await base44.asServiceRole.entities.UserProfile.update(profile.id, {
      notification_phone: phone,
      sms_welcome_sent_at: new Date().toISOString(),
    });

    return Response.json({ success: true, phone });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}