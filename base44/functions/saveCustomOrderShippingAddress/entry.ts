import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';
import { isSupportedCountry, builderShipsToCountry } from '../../shared/shippingDestinations.js';
import { prelaunchBlocks, prelaunchResponse } from '../../shared/prelaunch.js';

/**
 * Saves the buyer's shipping address on a custom build order.
 * The buyer enters it before paying the deposit and can confirm or edit it before
 * final payment; after final payment it is locked and changes go through Messages.
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    if (await prelaunchBlocks(base44, user)) return prelaunchResponse();

    const { orderId, address } = await req.json();
    if (!orderId || !address) {
      return Response.json({ error: 'orderId and address are required' }, { status: 400 });
    }

    const orders = await base44.asServiceRole.entities.Order.filter({ id: orderId });
    if (!orders.length) return Response.json({ error: 'Order not found' }, { status: 404 });
    const order = orders[0];

    // Only the buyer on the order (or an admin) may set its shipping address.
    if (order.user_id !== user.id && user.role !== 'admin') {
      return Response.json({ error: 'Forbidden: this order does not belong to you' }, { status: 403 });
    }
    if (order.order_type !== 'custom') {
      return Response.json({ error: 'Shipping addresses can only be changed on custom build orders.' }, { status: 400 });
    }
    if (order.final_payment_paid) {
      return Response.json({ error: 'Your shipping address is locked after final payment. Message the builder to change it.' }, { status: 400 });
    }

    const country = String(address.country || '').toUpperCase();
    const clean = {
      name: String(address.name || order.buyer_name || '').trim(),
      line1: String(address.line1 || '').trim(),
      line2: String(address.line2 || '').trim(),
      city: String(address.city || '').trim(),
      state: String(address.state || '').trim(),
      postal_code: String(address.postal_code || '').trim(),
      country,
    };

    if (!clean.line1 || !clean.city || !clean.postal_code || !country) {
      return Response.json({ error: 'A complete shipping address is required.' }, { status: 400 });
    }
    if (!isSupportedCountry(country)) {
      return Response.json({ error: "We can't ship to this country yet. Please choose a supported country." }, { status: 400 });
    }

    const builders = await base44.asServiceRole.entities.UserProfile.filter({ id: order.builder_id });
    if (!builders.length) return Response.json({ error: 'Builder profile not found' }, { status: 404 });
    if (!builderShipsToCountry(builders[0], country)) {
      return Response.json({ error: 'This builder ships within the US only.' }, { status: 400 });
    }

    await base44.asServiceRole.entities.Order.update(order.id, { shipping_address: clean });

    return Response.json({ success: true, shipping_address: clean });

  } catch (error) {
    console.error('saveCustomOrderShippingAddress error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});