import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import { sendAdminSms } from '../../shared/adminSms.js';
import { resolveCaller, isAdmin } from '../../shared/guards.js';

const APP_URL = 'https://stringed-collective.base44.app';
const ADMIN_BUILDERS_URL = `${APP_URL}/AdminAllBuilders`;

/**
 * Triggered by an entity automation when a new UserProfile is created
 * with is_seller === true. Sends the admin an SMS alert.
 *
 * Payload (entity automation): { event, data: <UserProfile> }
 */
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const { user, isService } = await resolveCaller(req, base44);
    if (!user && !isService) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const payload = await req.json().catch(() => ({}));
    const event = payload?.event;

    // The payload is only a key: load the profile itself from the database
    const profileId = payload?.event?.entity_id || payload?.data?.id || payload?.profile_id;
    if (!profileId) {
      return Response.json({ error: 'No profile id in payload' }, { status: 400 });
    }

    const profiles = await base44.asServiceRole.entities.UserProfile.filter({ id: profileId });
    const profile = profiles[0];
    if (!profile) {
      return Response.json({ error: 'Profile not found' }, { status: 404 });
    }

    // Only the platform, an admin or the profile owner may trigger this alert
    if (!isService && !isAdmin(user) && profile.user_id !== user.id) {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    const builderName =
      profile.business_name ||
      profile.display_name ||
      [profile.first_name, profile.last_name].filter(Boolean).join(' ') ||
      'New builder';
    const email = profile.email || 'no email on file';

    const message =
      `Stringed Collective: New builder profile created — ${builderName} (${email}). ` +
      `Review in admin: ${ADMIN_BUILDERS_URL}`;

    const sent = await sendAdminSms(message);

    return Response.json({
      event,
      sent,
      builder_id: profile.id,
      builder_name: builderName,
    });
  } catch (error) {
    console.error('notifyAdminNewBuilder error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}