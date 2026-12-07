import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

const BUILDER_FIELDS = ['status', 'builder_notes', 'refund_amount'];
const BUYER_FIELDS = ['buyer_notes', 'return_shipping_tracking'];

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { return_id, updates } = await req.json();
    if (!return_id || !updates || typeof updates !== 'object') {
      return Response.json({ error: 'Missing return_id or updates' }, { status: 400 });
    }

    const records = await base44.asServiceRole.entities.Return.filter({ id: return_id });
    if (!records.length) return Response.json({ error: 'Return not found' }, { status: 404 });
    const record = records[0];

    const isAdmin = user.role === 'admin';
    const profiles = await base44.asServiceRole.entities.UserProfile.filter({ user_id: user.id });
    const profile = profiles[0];
    const isBuilder = !!profile && record.builder_id === profile.id;
    const isBuyer = record.buyer_id === user.id || record.created_by_id === user.id;

    if (!isAdmin && !isBuilder && !isBuyer) {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    const allowed = isAdmin
      ? [...BUILDER_FIELDS, ...BUYER_FIELDS]
      : isBuilder ? BUILDER_FIELDS : BUYER_FIELDS;

    const safeUpdates = Object.fromEntries(
      Object.entries(updates).filter(([k]) => allowed.includes(k))
    );
    if (!Object.keys(safeUpdates).length) {
      return Response.json({ error: 'No permitted fields to update' }, { status: 400 });
    }

    const updated = await base44.asServiceRole.entities.Return.update(return_id, safeUpdates);
    return Response.json({ success: true, record: updated });
  } catch (error) {
    console.error('updateReturn error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});