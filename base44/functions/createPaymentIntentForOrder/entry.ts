import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';
import Stripe from 'npm:stripe@14.21.0';
import { prelaunchBlocks, prelaunchResponse } from '../../shared/prelaunch.js';
import { builderShareOfStripeFee } from '../../shared/payouts.js';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));

// Estimate Stripe fee: 2.9% + $0.30
function estimateStripeFee(amountCents) {
  return Math.round(amountCents * 0.029 + 30);
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    // Pre-launch: checkout is closed to everyone except admins.
    if (await prelaunchBlocks(base44, user)) return prelaunchResponse();

    const { orderId } = await req.json();
    if (!orderId) return Response.json({ error: 'orderId is required' }, { status: 400 });

    // Fetch the order
    const orders = await base44.asServiceRole.entities.Order.filter({ id: orderId });
    if (!orders.length) return Response.json({ error: 'Order not found' }, { status: 404 });
    const order = orders[0];

    // Only the buyer on the order (or an admin) may pay for it
    if (order.user_id !== user.id && user.role !== 'admin') {
      return Response.json({ error: 'Forbidden: this order does not belong to you' }, { status: 403 });
    }

    if (order.order_type !== 'stock') {
      return Response.json({ error: 'This endpoint only handles stock build orders' }, { status: 400 });
    }
    if (order.current_status !== 'pending_payment') {
      return Response.json({ error: 'Order is not in pending_payment state' }, { status: 400 });
    }

    // The charged amount is the order total the server computed at checkout.
    // Verify the stored breakdown adds up so a stale or tampered order is never charged.
    const storedTotalCents = Math.round((order.total_gross_amount || 0) * 100);
    const storedPartsCents = Math.round(
      ((order.subtotal_amount || 0) + (order.shipping_amount || 0) + (order.tax_amount || 0)) * 100
    );
    if (storedTotalCents <= 0) return Response.json({ error: 'Order has no valid amount' }, { status: 400 });
    if (Math.abs(storedPartsCents - storedTotalCents) > 1) {
      return Response.json({ error: 'Order totals are inconsistent. Please restart checkout.' }, { status: 400 });
    }

    // Fetch builder profile
    const builderProfiles = await base44.asServiceRole.entities.UserProfile.filter({ id: order.builder_id });
    if (!builderProfiles.length) return Response.json({ error: 'Builder profile not found' }, { status: 404 });
    const builder = builderProfiles[0];

    // Enforce payout-readiness
    if (!builder.stripe_payouts_enabled || !builder.stripe_charges_enabled || builder.stripe_onboarding_status !== 'complete') {
      return Response.json({ error: 'Builder Stripe account is not ready to accept payments' }, { status: 400 });
    }
    if (!builder.stripe_account_id) {
      return Response.json({ error: 'Builder does not have a Stripe account connected' }, { status: 400 });
    }

    // --- Fee calculations ---
    // Platform fee (5%) applies to the item subtotal ONLY — never to tax.
    const subtotalCents = Math.round((order.subtotal_amount || 0) * 100);
    const taxCents = Math.round((order.tax_amount || 0) * 100);
    const grossAmountCents = storedTotalCents;

    const platformFeeCents = Math.round(subtotalCents * 0.05);
    const stripeFeeCents = estimateStripeFee(grossAmountCents);

    // The charge is taken on the platform account and the funds stay there. The
    // builder is paid later, by a single transfer when the payout is released —
    // never at charge time.
    // Tax is retained by the platform for remittance; the builder's share is the
    // gross amount less the platform fee, the collected tax and the card fee.
    const applicationFeeCents = platformFeeCents + taxCents;
    // The card fee on the tax portion is absorbed by the platform, so the builder
    // carries only their share: fee × (amount excluding tax ÷ total payment).
    const builderStripeFeeCents = Math.round(builderShareOfStripeFee({
      stripeFee: stripeFeeCents / 100,
      amountExTax: (grossAmountCents - taxCents) / 100,
      totalAmount: grossAmountCents / 100,
    }) * 100);
    const builderNetCents = grossAmountCents - applicationFeeCents - builderStripeFeeCents;

    // First-sale protection: the builder's first payout is held until delivery is confirmed
    const isFirstTransaction = !builder.is_first_sale_completed;

    // Create Stripe PaymentIntent (funds held on the platform until payout release)
    const paymentIntent = await stripe.paymentIntents.create({
      amount: grossAmountCents,
      currency: 'usd',
      metadata: {
        order_id: order.id,
        builder_id: order.builder_id,
        buyer_id: user.id,
        platform: 'stringed_collective',
        tax_provider: order.tax_provider || 'stripe_tax',
        stripe_tax_calculation_id: order.stripe_tax_calculation_id || '',
        tax_amount: String(taxCents / 100),
      },
    });

    // Update order with PaymentIntent and fee calculations
    await base44.asServiceRole.entities.Order.update(order.id, {
      stripe_payment_intent_id: paymentIntent.id,
      stripe_account_id_destination: builder.stripe_account_id,
      platform_fee_percent: 0.05,
      platform_fee_amount: platformFeeCents / 100,
      stripe_fee_estimated: stripeFeeCents / 100,
      builder_net_payout_expected: builderNetCents / 100,
      is_first_transaction: isFirstTransaction,
      user_id: user.id,
    });

    return Response.json({
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
      feeBreakdown: {
        grossAmount: grossAmountCents / 100,
        platformFee: platformFeeCents / 100,
        taxAmount: taxCents / 100,
        applicationFee: applicationFeeCents / 100,
        estimatedStripeFee: stripeFeeCents / 100,
        estimatedBuilderNet: builderNetCents / 100,
      },
      isFirstTransaction,
    });

  } catch (error) {
    console.error('createPaymentIntentForOrder error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});