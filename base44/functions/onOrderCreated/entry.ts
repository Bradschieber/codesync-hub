import { createClientFromRequest } from 'npm:@base44/sdk@0.8.21';
import { sendAdminSms } from '../../shared/adminSms.js';
import { resolveCaller, isAdmin } from '../../shared/guards.js';

/**
 * Entity automation handler — triggers on Order create and update.
 * - Stock builds: trigger on create (order_type === "stock")
 * - Custom builds: trigger on update when payment_stage changes to "deposit_paid"
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { user, isService } = await resolveCaller(req, base44);
    if (!isService && !isAdmin(user)) {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    const payload = await req.json().catch(() => ({}));
    const { event, old_data } = payload;

    const orderId = event?.entity_id || payload?.data?.id || payload?.order_id;
    if (!orderId) {
      return Response.json({ skipped: true, reason: "No order ID" });
    }

    // Load the order from the database — the posted order object is never trusted
    const orders = await base44.asServiceRole.entities.Order.filter({ id: orderId });
    const order = orders[0];
    if (!order) {
      return Response.json({ skipped: true, reason: "Order not found" });
    }

    let shouldGenerate = false;
    let reason = "";

    if (event?.type === "create" && order.order_type === "stock") {
      shouldGenerate = true;
      reason = "Stock build order created";
    } else if (event?.type === "update" && order.order_type === "custom") {
      // Trigger when payment_stage transitions to deposit_paid
      const wasDepositPaid = old_data?.payment_stage === "deposit_paid";
      const isNowDepositPaid = order.payment_stage === "deposit_paid";
      if (!wasDepositPaid && isNowDepositPaid) {
        shouldGenerate = true;
        reason = "Custom build deposit paid";
      }
    }

    if (!shouldGenerate) {
      return Response.json({ skipped: true, reason: "Trigger condition not met" });
    }

    // Admin SMS alert: new paid order
    const buyerName = order.buyer_name || "Buyer";
    const builderName = order.builder_name || "Builder";
    const amount = order.total_gross_amount || order.total_amount || 0;
    const amountStr = typeof amount === "number" ? amount.toFixed(2) : amount;
    await sendAdminSms(
      `Stringed Collective: New ${order.order_type} order — ${builderName} → ${buyerName} ($${amountStr}). Reason: ${reason}. Order: ${orderId}`
    ).catch(e => console.error("Admin SMS error:", e.message));

    // Check if agreement already exists
    const existing = await base44.asServiceRole.entities.PurchaseAgreement.filter({ order_id: orderId });
    if (existing && existing.length > 0) {
      return Response.json({ skipped: true, reason: "Agreement already exists for this order" });
    }

    console.log(`Generating Purchase Agreement for order ${orderId}: ${reason}`);

    // Invoke the PDF generation function as service role
    const result = await base44.asServiceRole.functions.invoke("generatePurchaseAgreement", {
      order_id: orderId,
      regenerate: false,
    });

    console.log("Purchase Agreement generation result:", JSON.stringify(result?.data ?? result));

    return Response.json({ success: true, reason, result: result?.data ?? null });

  } catch (error) {
    console.error("onOrderCreated automation error:", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});