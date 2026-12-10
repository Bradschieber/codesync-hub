/**
 * Tracking registration alerts.
 *
 * Tracking is saved on the order even when Shippo rejects the registration, so the
 * shipment exists but no carrier status will ever arrive. The builder is not told;
 * the admins are, and the order carries the flag until it is registered.
 */

const APP_URL = 'https://stringedcollective.com';

/** Emails every admin account about a tracking registration that Shippo refused. */
export async function notifyAdminsOfTrackingFailure({ base44, order, trackingNumber, carrier, error }) {
  try {
    const admins = await base44.asServiceRole.entities.User.filter({ role: 'admin' });
    const emails = [...new Set(admins.map(a => a.email).filter(Boolean))];
    if (!emails.length) {
      console.error('Tracking alert: no admin email addresses found');
      return;
    }

    const variables = {
      order_number: (order?.id || '').slice(-8).toUpperCase(),
      builder_name: order?.builder_name || 'Unknown builder',
      carrier: carrier || order?.tracking_carrier || 'Unknown carrier',
      tracking_number: trackingNumber || order?.tracking_number || '',
      error_message: String(error || 'Shippo did not return a tracker'),
      admin_url: `${APP_URL}/AdminPayouts`,
    };

    for (const to of emails) {
      try {
        await base44.asServiceRole.integrations.Core.SendEmail({
          to,
          template_name: 'TrackingRegistrationFailed',
          variables,
          category: 'transactional',
        });
      } catch (sendError) {
        console.error(`Tracking alert to ${to} failed:`, sendError.message);
      }
    }
  } catch (lookupError) {
    // The alert must never break the tracking submission itself.
    console.error('Tracking alert failed:', lookupError.message);
  }
}