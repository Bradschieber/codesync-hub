import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';
import Stripe from 'npm:stripe@14.21.0';
import { PayoutError, assertPayoutAllowed, executeTransfer, recomputePayoutStatus, wasPaid } from '../../shared/payouts.js';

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

    // Everything that is ready goes out: the deposit share first, then the final
    // balance. Readiness carries the gates — a first-sale deposit becomes ready when
    // the admin approves it, and a first-sale final becomes ready only once delivery
    // is confirmed — so a held deposit is never skipped and never paid twice.
    const tiList = await base44.asServiceRole.entities.TransferInstruction.filter({ order_id: order.id });
    const ready = tiList
      .filter(t => t.status === 'ready_for_transfer' && !wasPaid(t))
      .sort((a, b) => {
        const rank = t => (t.type === 'deposit_release' ? 0 : 1);
        const byRank = rank(a) - rank(b);
        return byRank !== 0 ? byRank : new Date(a.created_date) - new Date(b.created_date);
      });

    if (!ready.length) {
      return Response.json({
        error: 'Nothing is ready to release on this order — no deposit or final payout is waiting to be transferred.',
        error_code: 'nothing_outstanding',
      }, { status: 400 });
    }

    // Resolve any active holds on the instructions being paid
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

    const transferred = [];

    for (const ti of ready) {
      try {
        await assertPayoutAllowed(base44, order, ti);
      } catch (guardError) {
        if (guardError instanceof PayoutError) {
          if (!transferred.length) {
            return Response.json({ error: guardError.message, error_code: guardError.code }, { status: 400 });
          }
          break;
        }
        throw guardError;
      }

      const destination = ti.stripe_account_id_destination || builderProfile.stripe_account_id;
      await base44.asServiceRole.entities.TransferInstruction.update(ti.id, {
        status: 'ready_for_transfer',
        stripe_account_id_destination: destination,
        admin_notes: adminNotes,
        admin_user_id: user.id,
      });

      // A test order with no real Stripe charge is recorded without moving money
      if (!order.stripe_charge_id) {
        await base44.asServiceRole.entities.TransferInstruction.update(ti.id, {
          status: 'succeeded',
          actual_release_date: new Date().toISOString(),
          admin_notes: `Manual release (no real Stripe charge on order): ${adminNotes || ''}`,
        });
        const releasedFields = ti.type === 'final_payout'
          ? { final_payout_released: true }
          : { deposit_payout_released: true };
        const payoutStatus = await recomputePayoutStatus(base44, { ...order, ...releasedFields }, ti.type);
        await base44.asServiceRole.entities.Order.update(order.id, {
          ...releasedFields,
          payout_status: payoutStatus,
        });
        await base44.asServiceRole.entities.AuditLog.create({
          event_type: 'PAYOUT_RELEASED',
          entity_type: 'Order',
          entity_id: order.id,
          order_id: order.id,
          actor_user_id: user.id,
          actor_role: 'admin',
          details_json: {
            amount: ti.transfer_amount_net,
            transfer_instruction_id: ti.id,
            transfer_type: ti.type,
            skip_stripe: true,
            reason: 'no_real_charge',
            admin_notes: adminNotes,
          },
        });
        transferred.push({ type: ti.type, amount: ti.transfer_amount_net, manual: true });
        continue;
      }

      try {
        const result = await executeTransfer({
          base44,
          stripe,
          order,
          ti: { ...ti, status: 'ready_for_transfer', stripe_account_id_destination: destination },
          user,
        });
        transferred.push(result);
      } catch (transferError) {
        if (transferError instanceof PayoutError) {
          if (!transferred.length) {
            return Response.json({ error: transferError.message, error_code: transferError.code }, { status: 400 });
          }
          break;
        }
        throw transferError;
      }
    }

    const total = transferred.reduce((sum, t) => sum + (Number(t.amountTransferred ?? t.amount) || 0), 0);
    return Response.json({
      success: true,
      message: transferred.length === 1
        ? `Payout released — $${total.toFixed(2)} sent to the builder.`
        : `Payout released — $${total.toFixed(2)} sent to the builder across ${transferred.length} transfers.`,
      transfers: transferred,
      amount: total,
    });

  } catch (error) {
    console.error('releasePayout error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});