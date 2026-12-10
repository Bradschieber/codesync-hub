import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

// Shippo carrier token map — same mapping the builder submission uses.
const CARRIER_TOKENS = {
  'UPS': 'ups',
  'FedEx': 'fedex',
  'USPS': 'usps',
  'DHL Express': 'dhl_express',
  'OnTrac': 'ontrac',
  'LaserShip': 'lasership',
};

/**
 * Re-registers an order's saved tracking with Shippo. Admin-only.
 *
 * Used when the builder's submission saved the tracking but the carrier refused to
 * register it. It only touches the Shippo fields — the order's status never moves
 * backwards, so an already verified shipment stays verified.
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });

    const { orderId } = await req.json();
    if (!orderId) return Response.json({ error: 'orderId is required' }, { status: 400 });

    const sb = base44.asServiceRole;
    const orders = await sb.entities.Order.filter({ id: orderId });
    if (!orders.length) return Response.json({ error: 'Order not found' }, { status: 404 });

    const order = orders[0];
    if (!order.tracking_number || !order.tracking_carrier) {
      return Response.json({ success: false, error: 'This order has no saved tracking to register.' });
    }
    if (order.shippo_tracker_id) {
      return Response.json({ success: true, message: 'Tracking is already registered with the carrier.' });
    }

    const shippoCarrier = CARRIER_TOKENS[order.tracking_carrier] || order.tracking_carrier.toLowerCase().replace(/\s+/g, '_');

    const shippoRes = await fetch('https://api.goshippo.com/tracks/', {
      method: 'POST',
      headers: {
        'Authorization': `ShippoToken ${Deno.env.get('SHIPPO_API_KEY')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        carrier: shippoCarrier,
        tracking_number: order.tracking_number,
        metadata: `order_id:${orderId}`,
      }),
    });

    if (!shippoRes.ok) {
      const errText = await shippoRes.text();
      console.error(`Shippo retry failed ${shippoRes.status}: ${errText}`);
      await sb.entities.AuditLog.create({
        event_type: 'TRACKING_REGISTRATION_RETRY_FAILED',
        entity_type: 'Order',
        entity_id: orderId,
        order_id: orderId,
        actor_user_id: user.id,
        actor_role: 'admin',
        details_json: { error: errText, shippo_carrier: shippoCarrier, tracking_number: order.tracking_number },
      });
      return Response.json({ success: false, error: `The carrier rejected the registration (${shippoRes.status}): ${errText}` });
    }

    const data = await shippoRes.json();
    const trackerId = data.tracking_number || null;
    const shippoStatus = data.tracking_status?.status || 'UNKNOWN';
    const latestEvent = data.tracking_history?.[data.tracking_history.length - 1];

    await sb.entities.Order.update(orderId, {
      shippo_tracker_id: trackerId,
      shippo_tracking_status: shippoStatus,
      shippo_tracking_url_provider: data.tracking_url_provider || null,
      shippo_latest_event: latestEvent ? (latestEvent.status_details || latestEvent.status) : null,
      shippo_latest_event_at: latestEvent?.status_date || null,
    });

    await sb.entities.AuditLog.create({
      event_type: 'TRACKING_REGISTERED',
      entity_type: 'Order',
      entity_id: orderId,
      order_id: orderId,
      actor_user_id: user.id,
      actor_role: 'admin',
      details_json: { shippo_tracker_id: trackerId, shippo_status: shippoStatus, shippo_carrier: shippoCarrier },
    });

    return Response.json({
      success: true,
      shippo_tracker_id: trackerId,
      shippo_status: shippoStatus,
      message: 'Tracking registered with the carrier.',
    });
  } catch (error) {
    console.error('registerOrderTracking error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});