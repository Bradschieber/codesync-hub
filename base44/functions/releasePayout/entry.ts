import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';
import Stripe from 'npm:stripe@14.21.0';
import { OPEN_TI_STATUSES, PayoutError, assertPayoutAllowed, executeTransfer, wasPaid } from '../../shared/payouts.js';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });

    const { orderId, adminNotes } = await req.json();
    if (!orderId) return Response.json({ error: 'orderId is required' }, { status: 400 });

    const orders = await base44.asServiceRole.entities.Order.filter({ id: orderId });
    if (!orders.length) return Response.json({ error: 'Order not found' }, { status: 404 });
    const order = orders[0];

    if (!['awaiting_release', 'held_first_sale'].includes(order.payout_status)) {
      return Response.json({ error: `Order payout status must be awaiting_release or held_first_sale, current: ${order.payout_status}` }, { status: 400 });
    }

    // Fetch builder profile — try by id, then user_id
    let builderProfile = null;
    if (order.builder_id) {
      const byId = await base44.asServiceRole.entities.UserProfile.filter({ id: order.builder_id });
      if (byId.length) {
        builderProfile = byId[0];
      } else {
        const byUserId = await base44.asServiceRole.entities.UserProfile.filter({ user_id: order.builder_id });
        if (byUserId.length) builderProfile = byUserId[0];
      }
    }

    if (!builderProfile) {
      return Response.json({
        error: 'Cannot release payout — builder profile not found.',
        error_code: 'BUILDER_NOT_FOUND',
        builder_id: order.builder_id,
      }, { status: 400 });
    }

    if (!builderProfile.stripe_account_id) {
      return Response.json({
        error: 'Cannot release payout — builder has not completed Stripe Connect setup.',
        error_code: 'STRIPE_NOT_CONNECTED',
        builder_id: order.builder_id,
      }, { status: 400 });
    }

    if (!builderProfile.stripe_payouts_enabled) {
      return Response.json({
        error: 'Cannot release payout — builder Stripe Connect account is not fully enabled for payouts.',
        error_code: 'STRIPE_PAYOUTS_DISABLED',
        builder_id: order.builder_id,
      }, { status: 400 });
    }

    // Release rules: a builder's first transaction is held until delivery is
    // confirmed for the supplied tracking number. From the second transaction on,
    // a verified tracking number is enough to release the payout.
    const isFirstTransaction = order.is_first_transaction ?? !builderProfile.is_first_sale_completed;

    if (isFirstTransaction && !order.delivery_confirmed) {
      return Response.json({ error: 'Delivery must be confirmed before releasing the builder\'s first payout' }, { status: 400 });
    }

    if (!isFirstTransaction && !order.tracking_verified) {
      return Response.json({ error: 'A verified tracking number is required before releasing payout' }, { status: 400 });
    }

    // The only thing left to pay is the outstanding final payout. Its net was
    // calculated when the payment was recorded — it is never recomputed from the
    // order total, and a deposit that already went out is never touched.
    const tiList = await base44.asServiceRole.entities.TransferInstruction.filter({ order_id: order.id });
    const outstanding = tiList
      .filter(t => t.type === 'final_payout' && OPEN_TI_STATUSES.includes(t.status) && !wasPaid(t))
      .sort((a, b) => new Date(a.created_date) - new Date(b.created_date))[0];

    if (!outstanding) {
      return Response.json({
        error: 'There is no outstanding final payout for this order — the builder has already been paid everything owed.',
        error_code: 'nothing_outstanding',
      }, { status: 400 });
    }

    try {
      await assertPayoutAllowed(base44, order, outstanding);
    } catch (guardError) {
      if (guardError instanceof PayoutError) {
        return Response.json({ error: guardError.message, error_code: guardError.code }, { status: 400 });
      }
      throw guardError;
    }

    const destination = outstanding.stripe_account_id_destination || builderProfile.stripe_account_id;
    await base44.asServiceRole.entities.TransferInstruction.update(outstanding.id, {
      status: 'ready_for_transfer',
      stripe_account_id_destination: destination,
      admin_notes: adminNotes,
      admin_user_id: user.id,
    });

    // Resolve any active holds
    const holds = await base44.asServiceRole.entities.PayoutHold.filter({ order_id: order.id, status: 'active' });
    for (const hold of holds) {
      await base44.asServiceRole.entities.PayoutHold.update(hold.id, {
        status: 'resolved',
        actual_release_date: new Date().toISOString(),
        resolved_by_event: 'admin_release',
        admin_notes: adminNotes,
        admin_user_id: user.id,
      });
    }

    // If this is a test order with no real Stripe charge, skip the actual transfer
    if (!order.stripe_charge_id) {
      await base44.asServiceRole.entities.TransferInstruction.update(outstanding.id, {
        status: 'succeeded',
        actual_release_date: new Date().toISOString(),
        admin_notes: `Manual release (no real Stripe charge on order): ${adminNotes || ''}`,
      });
      await base44.asServiceRole.entities.Order.update(order.id, {
        payout_status: 'fully_released',
        final_payout_released: true,
        stripe_account_id_destination: destination,
      });

      if (!builderProfile.is_first_sale_completed) {
        await base44.asServiceRole.entities.UserProfile.update(builderProfile.id, {
          is_first_sale_completed: true,
          last_successful_sale_date: new Date().toISOString().split('T')[0],
        });
      }

      await base44.asServiceRole.entities.AuditLog.create({
        event_type: 'PAYOUT_RELEASED',
        entity_type: 'Order',
        entity_id: order.id,
        order_id: order.id,
        actor_user_id: user.id,
        actor_role: 'admin',
        details_json: {
          amount: outstanding.transfer_amount_net,
          transfer_instruction_id: outstanding.id,
          skip_stripe: true,
          reason: 'no_real_charge',
          admin_notes: adminNotes,
        },
      });

      return Response.json({
        success: true,
        message: 'Payout released (manual — no Stripe transfer, no real charge on order).',
        amount: outstanding.transfer_amount_net,
      });
    }

    try {
      const result = await executeTransfer({
        base44,
        stripe,
        order,
        ti: { ...outstanding, status: 'ready_for_transfer', stripe_account_id_destination: destination },
        user,
      });
      return Response.json({ success: true, ...result });
    } catch (transferError) {
      if (transferError instanceof PayoutError) {
        return Response.json({ error: transferError.message, error_code: transferError.code }, { status: 400 });
      }
      throw transferError;
    }

  } catch (error) {
    console.error('releasePayout error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});