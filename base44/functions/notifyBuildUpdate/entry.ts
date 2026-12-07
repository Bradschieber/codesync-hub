import { createClientFromRequest } from 'npm:@base44/sdk@0.8.20';
import { resolveCaller, isAdmin, getUserProfileId, escapeHtml } from '../../shared/guards.js';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { user, isService } = await resolveCaller(req, base44);
    if (!user && !isService) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payload = await req.json().catch(() => ({}));
    const updateId = payload.updateId || payload.update_id || payload?.data?.id;
    if (!updateId) {
      return Response.json({ error: "updateId is required" }, { status: 400 });
    }

    // Load the update, and its order through the stored link, from the database
    const updates = await base44.asServiceRole.entities.BuildUpdate.filter({ id: updateId });
    const update = updates[0];
    if (!update) {
      return Response.json({ error: "Update not found" }, { status: 404 });
    }

    const orders = update.order_id
      ? await base44.asServiceRole.entities.Order.filter({ id: update.order_id })
      : [];
    const order = orders[0];
    if (!order) {
      return Response.json({ error: "Order not found" }, { status: 404 });
    }

    // Only the builder who posted the update, an admin or the platform may notify the buyer
    if (!isService && !isAdmin(user)) {
      const profileId = await getUserProfileId(base44, user.id);
      if (!profileId || update.builder_id !== profileId) {
        return Response.json({ error: "Forbidden" }, { status: 403 });
      }
    }

    const buyerEmail = order.buyer_email;
    const buyerName  = order.buyer_name || "there";
    const itemName   = order.items?.[0]?.product_name || "your instrument";
    const builderName = order.builder_name || "Your builder";

    if (buyerEmail) {
      await base44.asServiceRole.integrations.Core.SendEmail({
        to: buyerEmail,
        subject: `${builderName} just posted a new build update on ${itemName}`,
        body: `
Hi ${buyerName},

${builderName} just shared a new progress update on your custom build:

"${escapeHtml(update.title)}"${update.description ? `\n\n${escapeHtml(update.description)}` : ""}

Log in to view the full update, including any photos or video they shared.

— Stringed Collective
        `.trim(),
      });
    }

    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});