/**
 * Single source of truth for a builder's Stripe connection state.
 *
 * Used by the Connect webhook (push) and the on-demand sync (pull) so both write
 * the same fields with the same rules. A builder counts as connected only when
 * Stripe reports BOTH charges_enabled and payouts_enabled.
 */

export function deriveStripeStatus(account) {
  const chargesEnabled = account?.charges_enabled === true;
  const payoutsEnabled = account?.payouts_enabled === true;
  const detailsSubmitted = account?.details_submitted === true;

  let status = 'in_progress';
  if (chargesEnabled && payoutsEnabled) {
    status = 'complete';
  } else if (detailsSubmitted && (account?.requirements?.pending_verification || []).length > 0) {
    status = 'pending_verification';
  }

  return { status, chargesEnabled, payoutsEnabled, detailsSubmitted };
}

/** The UserProfile fields that record this account's state. */
export function profileFieldsFromAccount(account) {
  const { status, chargesEnabled, payoutsEnabled, detailsSubmitted } = deriveStripeStatus(account);
  return {
    stripe_charges_enabled: chargesEnabled,
    stripe_payouts_enabled: payoutsEnabled,
    details_submitted: detailsSubmitted,
    stripe_onboarding_status: status,
  };
}

/** What Stripe still needs, for the builder-facing payments screen. */
export function requirementSummary(account) {
  const requirements = account?.requirements || {};
  return {
    currently_due: requirements.currently_due || [],
    past_due: requirements.past_due || [],
    disabled_reason: requirements.disabled_reason || null,
  };
}