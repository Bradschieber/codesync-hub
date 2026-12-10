import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';
import Stripe from 'npm:stripe@14.21.0';
import { PayoutError, assertPayoutAllowed, executeTransfer } from '../../shared/payouts.js';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));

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

    // A failed instruction is still owed and is retried from here. The payout guards
    // below still refuse a duplicate or an over-payment.
    if (!['ready_for_transfer', 'failed'].includes(ti.status)) {
      return Response.json({ error: `TransferInstruction must be ready_for_transfer or failed, current: ${ti.status}` }, { status: 400 });
    }

    if (!ti.stripe_account_id_destination) {
      return Response.json({ error: 'No Stripe destination account set on TransferInstruction' }, { status: 400 });
    }

    const orders = await base44.asServiceRole.entities.Order.filter({ id: ti.order_id });
    if (!orders.length) return Response.json({ error: 'Order not found' }, { status: 404 });
    const order = orders[0];

    // Per-order guard: an instruction is never paid twice, and the transfers for an
    // order never add up to more than the builder is owed for it.
    try {
      await assertPayoutAllowed(base44, order, ti);
    } catch (guardError) {
      if (guardError instanceof PayoutError) {
        return Response.json({ error: guardError.message, error_code: guardError.code }, { status: 400 });
      }
      throw guardError;
    }

    try {
      const result = await executeTransfer({ base44, stripe, order, ti, user });
      return Response.json({ success: true, ...result });
    } catch (transferError) {
      if (transferError instanceof PayoutError) {
        return Response.json({ error: transferError.message, error_code: transferError.code }, { status: 400 });
      }
      throw transferError;
    }

  } catch (error) {
    console.error('processTransferInstruction error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});