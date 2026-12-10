/**
 * Payout failure alerts.
 *
 * A failed transfer is money the builder is still owed, so the admins hear about
 * it immediately. Recipients are resolved from the admin accounts in the database,
 * never from a caller's payload and never from a hardcoded address.
 */

const APP_URL = 'https://stringedcollective.com';

const TRANSFER_TYPE_LABELS = {
  deposit_release: 'Deposit',
  final_payout: 'Final balance',
  refund_adjustment: 'Refund adjustment',
};

/** Emails every admin account about a failed transfer. Never throws. */
export async function notifyAdminsOfTransferFailure({ base44, order, ti, error }) {
  try {
    const admins = await base44.asServiceRole.entities.User.filter({ role: 'admin' });
    const emails = [...new Set(admins.map(a => a.email).filter(Boolean))];
    if (!emails.length) {
      console.error('Payout failure alert: no admin email addresses found');
      return;
    }

    const variables = {
      order_number: (order?.id || '').slice(-8).toUpperCase(),
      builder_name: order?.builder_name || 'Unknown builder',
      transfer_type: TRANSFER_TYPE_LABELS[ti?.type] || 'Payout',
      amount: (Number(ti?.transfer_amount_net) || 0).toFixed(2),
      error_message: String(error?.message || error || 'Unknown Stripe error'),
      admin_url: `${APP_URL}/AdminPayouts`,
    };

    for (const to of emails) {
      try {
        await base44.asServiceRole.integrations.Core.SendEmail({
          to,
          template_name: 'PayoutFailed',
          variables,
          category: 'transactional',
        });
      } catch (sendError) {
        console.error(`Payout failure alert to ${to} failed:`, sendError.message);
      }
    }
  } catch (lookupError) {
    // The alert must never mask the payout failure itself.
    console.error('Payout failure alert failed:', lookupError.message);
  }
}