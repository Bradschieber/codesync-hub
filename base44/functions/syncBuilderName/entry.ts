import { createClientFromRequest } from 'npm:@base44/sdk@0.8.20';
import { resolveCaller, isAdmin } from '../../shared/guards.js';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { user, isService } = await resolveCaller(req, base44);

    const body = await req.json().catch(() => ({}));
    const { data, old_data } = body;

    const builderId = data?.id || body?.event?.entity_id || body?.builder_id;
    if (!builderId) {
      return Response.json({ error: "No builder id found in payload" }, { status: 400 });
    }

    // Load the profile from the database — the posted record is never trusted
    const profiles = await base44.asServiceRole.entities.UserProfile.filter({ id: builderId });
    const profile = profiles[0];
    if (!profile) {
      return Response.json({ error: "Builder profile not found" }, { status: 404 });
    }

    // Platform invocations, admins and the profile owner may sync the name
    if (!isService && !isAdmin(user) && profile.user_id !== user.id) {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    // Only proceed if business_name or display_name changed
    const newName = profile.business_name || profile.display_name;
    const oldName = old_data?.business_name || old_data?.display_name;

    if (!newName || newName === oldName) {
      return Response.json({ message: "No name change detected, skipping sync." });
    }

    // Find all products by this builder
    const products = await base44.asServiceRole.entities.Product.filter({ builder_id: builderId });

    // Update each product's builder_name
    await Promise.all(
      products.map(p => base44.asServiceRole.entities.Product.update(p.id, { builder_name: newName }))
    );

    return Response.json({ message: `Synced builder_name to "${newName}" for ${products.length} product(s).` });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});