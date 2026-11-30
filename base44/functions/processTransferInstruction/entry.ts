import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });

    const { transferInstructionId } = await req.json();
    if (!transferInstructionId) return Response.json({ error: 'transferInstructionId is required' }, { status: 400 });

    const tiList = await base44.asServiceRole.entities.TransferInstruction.filter({ id: transferInstructionId });
    if (!tiList.length) return Response.json({ error: 'TransferInstruction not found' }, { status: 404 });
    const ti = tiList[0];

    if (ti.status !== 'ready_for_transfer') {
      return Response.json({ error: `TransferInstruction must be ready_for_transfer, current: ${ti.status}` }, { status: 400 });
    }

    if (!ti.stripe_account_id_destination) {
      return Response.json({ error: 'No Stripe destination account set on TransferInstruction' }, { status: 400 });
    }

    const transferAmountCents = Math.round(ti.transfer_amount_net * 100);
    if (transferAmountCents <= 0) {
      return Response.json({ error: 'Transfer amount must be greater than zero' }, { status: 400 });
    }

    // Mark as initiated before calling Stripe
    await base44.asServiceRole.entities.TransferInstruction.update(ti.id, {
      status: 'transfer_initiated',
      admin_user_id: user.id,
    });

    // The builder was already paid at charge time: the order was charged as a
    // destination charge, so Stripe moved their share into their connected account
    // then. This records the release — it must never move money a second time.
    await base44.asServiceRole.entities.TransferInstruction.update(ti.id, {
      status: 'succeeded',
      actual_release_date: new Date().toISOString(),
      admin_notes: `Released — paid at charge time (destination charge). ${ti.admin_notes || ''}`.trim(),
    });

    await base44.asServiceRole.entities.Order.update(ti.order_id, {
      payout_status: 'fully_released',
      final_payout_released: true,
    });

    // First-sale protection: mark builder as having completed their first payout
    if (ti.builder_id) {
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
      order_id: ti.order_id,
      actor_user_id: user.id,
      actor_role: 'admin',
      details_json: {
        amount: ti.transfer_amount_net,
        destination: ti.stripe_account_id_destination,
        paid_at_charge: true,
      },
    });

    // Fire notification
    await base44.asServiceRole.functions.invoke('sendOrderNotification', {
      eventType: 'PAYOUT_RELEASED',
      orderId: ti.order_id,
      extra: { amount: ti.transfer_amount_net },
    }).catch(e => console.error('Notification error:', e.message));

    return Response.json({
      success: true,
      amountReleased: ti.transfer_amount_net,
      paidAtCharge: true,
    });

  } catch (error) {
    console.error('processTransferInstruction error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});