import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { order_id, updates, action } = await req.json();
    if (!order_id || (!updates && !action)) return Response.json({ error: 'Missing order_id or updates' }, { status: 400 });

    // Verify the caller is the builder for this order
    const profiles = await base44.asServiceRole.entities.UserProfile.filter({ user_id: user.id });
    if (!profiles.length) return Response.json({ error: 'No builder profile found' }, { status: 403 });

    const profile = profiles[0];
    const order = await base44.asServiceRole.entities.Order.get(order_id);
    if (!order) return Response.json({ error: 'Order not found' }, { status: 404 });

    // Only allow if this builder owns the order
    const builderName = profile.business_name || profile.display_name;
    const isBuilder = order.builder_id === profile.id || order.items?.some(i => i.builder_name === builderName);
    if (!isBuilder) return Response.json({ error: 'Forbidden' }, { status: 403 });

    // Explicit build transitions — the only status change a builder may make.
    if (action === 'mark_build_in_progress') {
      if (order.current_status !== 'build_authorized') {
        return Response.json({ error: `Build cannot be started from status: ${order.current_status}` }, { status: 400 });
      }
      const started = await base44.asServiceRole.entities.Order.update(order_id, {
        current_status: 'build_in_progress',
        fulfillment_status: 'build_in_progress',
      });
      return Response.json({ success: true, order: started });
    }

    // Whitelist of fields builders are allowed to update.
    // fulfillment_status is deliberately excluded: lifecycle status changes only
    // happen through the explicit actions above (e.g. mark_build_in_progress).
    const ALLOWED_FIELDS = [
      'tracking_number', 'tracking_carrier', 'builder_notes', 'builder_internal_notes',
      'build_start_date', 'estimated_build_completion_date'
    ];
    const safeUpdates = Object.fromEntries(
      Object.entries(updates).filter(([k]) => ALLOWED_FIELDS.includes(k))
    );

    const updated = await base44.asServiceRole.entities.Order.update(order_id, safeUpdates);
    return Response.json({ success: true, order: updated });
  } catch (error) {
    console.error('updateOrderByBuilder error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});