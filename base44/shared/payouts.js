/**
 * Shared payout rules for Stringed Collective.
 *
 * One platform fee calculation (5% of the item amount, never of tax or shipping),
 * one builder-net calculation, and the per-order guards that stop a builder from
 * being paid twice for the same order.
 */

import { notifyAdminsOfTransferFailure } from './payoutAlerts.js';

export const PLATFORM_FEE_PERCENT = 0.05;

// A transfer instruction in one of these states still has money to move.
// 'succeeded' and 'transfer_initiated' are never paid again.
export const OPEN_TI_STATUSES = ['created', 'ready_for_transfer', 'pending_hold_resolution', 'pending_admin_approval'];

export function round2(value) {
  return Math.round((Number(value) || 0) * 100) / 100;
}

/** Platform fee: 5% of the item amount, never of tax or shipping. */
export function computePlatformFee(itemAmountExclTax) {
  return round2((Number(itemAmountExclTax) || 0) * PLATFORM_FEE_PERCENT);
}

/** Estimated card processing fee (2.9% + 30¢), used until Stripe reports the real fee. */
export function estimateStripeFee(amount) {
  return round2((Number(amount) || 0) * 0.029 + 0.3);
}

/**
 * The builder's share of the card fee. Sales tax is collected for remittance and
 * carries no card fee for the builder, so the fee is split in proportion to the
 * payment: fee × (amount excluding tax ÷ total payment). The platform absorbs the
 * rest. Payments without tax keep the full fee on the builder, as before.
 */
export function builderShareOfStripeFee({ stripeFee, amountExTax, totalAmount }) {
  const fee = Number(stripeFee) || 0;
  const total = Number(totalAmount) || 0;
  const exTax = Number(amountExTax) || 0;
  if (total <= 0 || exTax >= total) return round2(fee);
  return round2(fee * (exTax / total));
}

/**
 * What the builder keeps: the payment less the tax collected on it, the platform
 * fee and the builder's share of the card fee. `gross` is the total charged, tax
 * included; `stripeFee` is the full card fee for that payment.
 */
export function computeBuilderNet({ gross, platformFee, tax = 0, stripeFee = 0 }) {
  const total = Number(gross) || 0;
  const amountExTax = round2(total - (Number(tax) || 0));
  const builderFee = builderShareOfStripeFee({ stripeFee, amountExTax, totalAmount: total });
  return round2(amountExTax - (Number(platformFee) || 0) - builderFee);
}

export class PayoutError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

/**
 * The most this order may ever pay the builder, however many transfers it takes.
 * Succeeded Payment records (written by the payment webhooks with the real Stripe
 * fees) are the source of truth; the order's expected net is the fallback.
 */
export async function builderOwedForOrder(base44, order) {
  const payments = await base44.asServiceRole.entities.Payment.filter({ order_id: order.id, status: 'succeeded' });
  // One charge can leave more than one Payment row behind (an old webhook overlap
  // wrote a second row for the same payment intent). Count each payment intent once,
  // and on custom orders ignore stock 'full_purchase' rows entirely, so the owed
  // total can never inflate and let the same money be paid out twice.
  const seen = new Set();
  let counted = 0;
  let owedFromPayments = 0;
  for (const p of payments) {
    // Drop the stock artifact first: it shares its payment intent with the real
    // deposit row, so skipping it after de-duplicating would discard the deposit too.
    if (order.order_type === 'custom' && p.type === 'full_purchase') continue;
    const key = p.stripe_payment_intent_id || p.id;
    if (seen.has(key)) continue;
    seen.add(key);
    counted += 1;
    owedFromPayments += Number(p.net_for_builder) || 0;
  }
  if (counted > 0) {
    return round2(owedFromPayments);
  }
  if (order.builder_net_payout_expected !== undefined && order.builder_net_payout_expected !== null) {
    return round2(order.builder_net_payout_expected);
  }
  const gross = Number(order.total_gross_amount || order.total_amount || 0);
  return computeBuilderNet({
    gross,
    platformFee: order.platform_fee_amount ?? computePlatformFee(order.subtotal_amount ?? gross),
    tax: order.tax_amount || 0,
    stripeFee: order.stripe_fee_amount || 0,
  });
}

/**
 * Evidence that an instruction has already been paid. The status alone is not
 * enough: the old double-payout bug reset a succeeded instruction back to an open
 * status, so a transfer id or release date also proves the money went out.
 */
export function wasPaid(ti) {
  return ti.status === 'succeeded' || !!ti.stripe_transfer_id || !!ti.actual_release_date;
}

/**
 * Refuses a transfer when the instruction already went out or is in flight, or
 * when paying it would take the builder's total for this order above what they
 * are owed. Every payout path must pass through this.
 */
export async function assertPayoutAllowed(base44, order, ti) {
  if (!ti) throw new PayoutError('no_instruction', 'There is no transfer instruction to pay.');
  if (wasPaid(ti)) {
    throw new PayoutError('already_paid', 'This transfer already went out — the builder has already been paid for it.');
  }
  if (ti.status === 'transfer_initiated') {
    throw new PayoutError('in_flight', 'This transfer is already on its way to Stripe.');
  }
  if (ti.type === 'deposit_release' && order.deposit_payout_released) {
    throw new PayoutError('already_paid', 'The deposit for this order has already been paid out.');
  }
  if (ti.type === 'final_payout' && order.final_payout_released) {
    throw new PayoutError('already_paid', 'The final payout for this order has already been released.');
  }

  const amount = round2(ti.transfer_amount_net);
  if (amount <= 0) throw new PayoutError('invalid_amount', 'Transfer amount must be greater than zero.');

  const all = await base44.asServiceRole.entities.TransferInstruction.filter({ order_id: order.id });
  const alreadyPaid = round2(
    all
      .filter(t => t.id !== ti.id && wasPaid(t))
      .reduce((sum, t) => sum + (Number(t.transfer_amount_net) || 0), 0)
  );
  const owed = await builderOwedForOrder(base44, order);

  if (round2(alreadyPaid + amount) > round2(owed) + 0.01) {
    throw new PayoutError(
      'exceeds_owed',
      `This transfer would pay $${round2(alreadyPaid + amount).toFixed(2)} for an order that owes the builder $${owed.toFixed(2)}.`
    );
  }

  return { amount, alreadyPaid, owed };
}

/**
 * The order's payout status after a transfer lands. A custom order is only
 * 'fully_released' when nothing is still owed: the deposit share and the final
 * share must both have gone out. While any instruction is still open the order is
 * 'partially_released', so a deposit paid early never reads as a finished payout.
 */
export async function recomputePayoutStatus(base44, order, paidType) {
  const all = await base44.asServiceRole.entities.TransferInstruction.filter({ order_id: order.id });
  // A failed transfer is money still owed: the order can never read as released.
  if (all.some(t => t.status === 'failed')) return 'payout_failed';
  const open = all.filter(t => OPEN_TI_STATUSES.includes(t.status) && !wasPaid(t));
  if (open.length > 0) return 'partially_released';

  const finalPaid =
    paidType === 'final_payout' ||
    order.final_payout_released === true ||
    all.some(t => t.type === 'final_payout' && wasPaid(t));

  return finalPaid ? 'fully_released' : 'partially_released';
}

/**
 * The Stripe charge that funded this instruction. Every payment has its own charge,
 * so a deposit and a final balance never share one.
 */
export async function resolveSourceCharge(base44, order, ti) {
  const paymentType = ti.type === 'deposit_release'
    ? 'deposit'
    : (order.order_type === 'stock' ? 'full_purchase' : 'final_balance');
  const payments = await base44.asServiceRole.entities.Payment.filter({
    order_id: order.id,
    status: 'succeeded',
    type: paymentType,
  });
  const withCharge = payments.find(p => p.stripe_charge_id);
  if (withCharge) return withCharge.stripe_charge_id;
  if (ti.type === 'deposit_release') return order.stripe_charge_id || null;
  return order.stripe_final_charge_id || order.stripe_charge_id || null;
}

/**
 * Sends one transfer to the builder and records it. Both the admin payout release
 * and the direct instruction processor use this, so the two can never diverge.
 */
export async function executeTransfer({ base44, stripe, order, ti, user }) {
  if (!ti.stripe_account_id_destination) {
    throw new PayoutError('no_destination', 'No Stripe destination account set on this transfer instruction.');
  }
  const amount = round2(ti.transfer_amount_net);
  // Tie the transfer to the charge that funded it, so the funds move as soon as
  // that charge clears instead of waiting on the platform's available balance.
  const sourceCharge = await resolveSourceCharge(base44, order, ti);

  await base44.asServiceRole.entities.TransferInstruction.update(ti.id, {
    status: 'transfer_initiated',
    admin_user_id: user.id,
  });

  let stripeTransfer;
  try {
    stripeTransfer = await stripe.transfers.create({
      amount: Math.round(amount * 100),
      currency: 'usd',
      destination: ti.stripe_account_id_destination,
      ...(sourceCharge ? { source_transaction: sourceCharge } : {}),
      metadata: {
        transfer_instruction_id: ti.id,
        order_id: order.id,
        builder_id: order.builder_id,
        platform: 'stringed_collective',
      },
    });
  } catch (stripeError) {
    await base44.asServiceRole.entities.TransferInstruction.update(ti.id, {
      status: 'failed',
      failure_reason: stripeError.message,
    });
    await base44.asServiceRole.entities.Order.update(order.id, { payout_status: 'payout_failed' });
    await base44.asServiceRole.entities.AuditLog.create({
      event_type: 'TRANSFER_FAILED',
      entity_type: 'TransferInstruction',
      entity_id: ti.id,
      order_id: order.id,
      actor_user_id: user.id,
      actor_role: 'admin',
      details_json: { error: stripeError.message },
    });
    // The money is still owed, so the admins hear about it straight away.
    await notifyAdminsOfTransferFailure({ base44, order, ti, error: stripeError });
    throw new PayoutError('stripe_failed', 'Stripe transfer failed: ' + stripeError.message);
  }

  await base44.asServiceRole.entities.TransferInstruction.update(ti.id, {
    status: 'succeeded',
    stripe_transfer_id: stripeTransfer.id,
    actual_release_date: new Date().toISOString(),
    failure_reason: null,
  });

  // A deposit never completes the order: the status is derived from what is still
  // open, so 'fully_released' means every share actually went out.
  const releasedFields = ti.type === 'final_payout'
    ? { final_payout_released: true }
    : { deposit_payout_released: true };
  const payoutStatus = await recomputePayoutStatus(base44, { ...order, ...releasedFields }, ti.type);
  await base44.asServiceRole.entities.Order.update(order.id, {
    ...releasedFields,
    payout_status: payoutStatus,
  });

  // First-sale protection ends with the final payout only. A deposit released early
  // must never clear the builder's first-sale flag, or the final balance would ship
  // without the delivery hold.
  if (ti.builder_id && ti.type === 'final_payout') {
    const builderProfiles = await base44.asServiceRole.entities.UserProfile.filter({ id: ti.builder_id });
    if (builderProfiles.length && !builderProfiles[0].is_first_sale_completed) {
      await base44.asServiceRole.entities.UserProfile.update(ti.builder_id, {
        is_first_sale_completed: true,
        last_successful_sale_date: new Date().toISOString().split('T')[0],
      });
    }
  }

  await base44.asServiceRole.entities.AuditLog.create({
    event_type: 'TRANSFER_SUCCEEDED',
    entity_type: 'TransferInstruction',
    entity_id: ti.id,
    order_id: order.id,
    actor_user_id: user.id,
    actor_role: 'admin',
    details_json: {
      stripe_transfer_id: stripeTransfer.id,
      amount,
      transfer_type: ti.type,
      destination: ti.stripe_account_id_destination,
    },
  });

  await base44.asServiceRole.functions.invoke('sendOrderNotification', {
    eventType: 'PAYOUT_RELEASED',
    orderId: order.id,
    extra: { amount },
  }).catch(e => console.error('Notification error:', e.message));

  return { stripeTransferId: stripeTransfer.id, amountTransferred: amount, transferType: ti.type };
}