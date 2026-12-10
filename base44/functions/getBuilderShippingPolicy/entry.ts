import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

/**
 * Tells a buyer which destinations a builder ships to, so the address form can
 * offer the right country list. Returns the shipping policy only — no profile data.
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { builder_id } = await req.json();
    if (!builder_id) return Response.json({ error: 'builder_id is required' }, { status: 400 });

    const profiles = await base44.asServiceRole.entities.UserProfile.filter({ id: builder_id });
    if (!profiles.length) return Response.json({ error: 'Builder profile not found' }, { status: 404 });

    const builder = profiles[0];
    return Response.json({
      ships_internationally: !!builder.ships_internationally,
      ships_domestically: builder.ships_domestically !== false,
    });

  } catch (error) {
    console.error('getBuilderShippingPolicy error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});