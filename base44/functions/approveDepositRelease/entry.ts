import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';
import Stripe from 'npm:stripe@14.21.0';
import { PayoutError, assertPayoutAllowed, executeTransfer, recomputePayoutStatus } from '../../shared/payouts.js';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });

    const { orderId, approved, adminNotes } = await req.json();
    if (!orderId || approved === undefined) {
      return Response.json({ error: 'orderId and approved (boolean) are required' }, { status: 400 });
    }

    const orders = await base44.asServiceRole.entities.Order.filter({ id: orderId });
    if (!orders.length) return Response.json({ error: 'Order not found' }, { status: 404 });
    const order = orders[0];

    if (order.current_status !== 'deposit_paid_pending_admin_release') {
      return Response.json({ error: `Order must be in deposit_paid_pending_admin_release state, current: ${order.current_status}` }, { status: 400 });
    }

    if (!approved) {
      // Admin holds the deposit — keep in pending state with a hold note
      const tiList = await base44.asServiceRole.entities.TransferInstruction.filter({ order_id: order.id });
      for (const ti of tiList) {
        if (ti.status === 'pending_admin_approval') {
          await base44.asServiceRole.entities.TransferInstruction.update(ti.id, {
            status: 'pending_admin_approval',
            admin_notes: adminNotes || 'Deposit release held by admin',
            admin_user_id: user.id,
          });
        }
      }

      await base44.asServiceRole.entities.AuditLog.create({
        event_type: 'DEPOSIT_RELEASE_HELD',
        entity_type: 'Order',
        entity_id: order.id,
        order_id: order.id,
        actor_user_id: user.id,
        actor_role: 'admin',
        details_json: { admin_notes: adminNotes },
      });

      return Response.json({ success: true, message: 'Deposit release held. Order remains pending admin approval.' });
    }

    // Approved — authorize the build and release the deposit to the builder.
    // The deposit is never held by the first-sale protection: it funds materials.
    await base44.asServiceRole.entities.Order.update(order.id, {
      current_status: 'build_authorized',
      payout_status: 'awaiting_release',
    });

    const tiList = await base44.asServiceRole.entities.TransferInstruction.filter({ order_id: order.id });
    const depositTI = tiList
      .filter(ti => ti.type === 'deposit_release' && ti.status === 'pending_admin_approval')
      .sort((a, b) => new Date(a.created_date) - new Date(b.created_date))[0] || null;

    // Clear any legacy first-sale deposit hold left on older orders
    const holds = await base44.asServiceRole.entities.PayoutHold.filter({ order_id: order.id, status: 'active' });
    for (const hold of holds) {
      if (hold.reason === 'first_custom_deposit_hold') {
        await base44.asServiceRole.entities.PayoutHold.update(hold.id, {
          status: 'resolved',
          actual_release_date: new Date().toISOString(),
          resolved_by_event: 'admin_approved_deposit_release',
          admin_notes: adminNotes,
          admin_user_id: user.id,
        });
      }
    }

    let transferResult = null;
    let transferProblem = null;

    if (depositTI) {
      const destination = depositTI.stripe_account_id_destination || order.stripe_account_id_destination;
      await base44.asServiceRole.entities.TransferInstruction.update(depositTI.id, {
        status: 'ready_for_transfer',
        stripe_account_id_destination: destination,
        admin_notes: adminNotes,
        admin_user_id: user.id,
        expected_release_date: new Date().toISOString(),
      });

      if (!order.stripe_charge_id) {
        // No real Stripe charge on this order — record the release without moving money.
        await base44.asServiceRole.entities.TransferInstruction.update(depositTI.id, {
          status: 'succeeded',
          actual_release_date: new Date().toISOString(),
          admin_notes: `Manual deposit release (no real Stripe charge on order): ${adminNotes || ''}`,
        });
        const payoutStatus = await recomputePayoutStatus(
          base44,
          { ...order, deposit_payout_released: true },
          'deposit_release'
        );
        await base44.asServiceRole.entities.Order.update(order.id, {
          deposit_payout_released: true,
          payout_status: payoutStatus,
        });
        transferResult = { amountTransferred: depositTI.transfer_amount_net, manual: true };
      } else {
        const builderProfiles = await base44.asServiceRole.entities.UserProfile.filter({ id: order.builder_id });
        const builder = builderProfiles[0] || {};
        if (builder.stripe_account_id && builder.stripe_payouts_enabled) {
          try {
            await assertPayoutAllowed(base44, order, { ...depositTI, status: 'ready_for_transfer' });
            transferResult = await executeTransfer({
              base44,
              stripe,
              order,
              ti: { ...depositTI, status: 'ready_for_transfer', stripe_account_id_destination: destination },
              user,
            });
          } catch (err) {
            transferProblem = err.message;
            console.error('Deposit transfer failed:', err.message);
          }
        } else {
          transferProblem = 'the builder\'s Stripe account is not ready for payouts yet, so the deposit is queued and can be released once it is.';
        }
      }
    }

    await base44.asServiceRole.entities.AuditLog.create({
      event_type: 'DEPOSIT_RELEASE_APPROVED',
      entity_type: 'Order',
      entity_id: order.id,
      order_id: order.id,
      actor_user_id: user.id,
      actor_role: 'admin',
      details_json: {
        admin_notes: adminNotes,
        transfer_instruction_id: depositTI?.id,
        amount: depositTI?.transfer_amount_net,
        stripe_transfer_id: transferResult?.stripeTransferId,
        transfer_problem: transferProblem,
      },
    });

    // Fire notification
    await base44.asServiceRole.functions.invoke('sendOrderNotification', {
      eventType: 'DEPOSIT_APPROVED',
      orderId: order.id,
    }).catch(e => console.error('Notification error:', e.message));

    const amountLabel = depositTI ? `$${Number(depositTI.transfer_amount_net).toFixed(2)}` : null;
    const message = transferResult
      ? `Deposit release approved — ${amountLabel} sent to the builder. Build is now authorized.`
      : transferProblem
      ? `Deposit release approved and the build is authorized, but the deposit has not been transferred: ${transferProblem}`
      : 'Deposit release approved. Build is now authorized. No deposit transfer was outstanding.';

    return Response.json({
      success: true,
      message,
      amount: depositTI?.transfer_amount_net,
      transferred: !!transferResult,
    });

  } catch (error) {
    console.error('approveDepositRelease error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});