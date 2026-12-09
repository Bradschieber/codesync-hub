import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

const APP_URL = 'https://stringedcollective.com';

// Approves a builder storefront and emails the builder about it
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (user?.role !== 'admin') {
      return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    const { builder_profile_id } = await req.json();
    if (!builder_profile_id) {
      return Response.json({ error: 'builder_profile_id is required' }, { status: 400 });
    }

    const sb = base44.asServiceRole;

    // Fetch the builder profile
    const profiles = await sb.entities.UserProfile.filter({ id: builder_profile_id });
    if (!profiles || profiles.length === 0) {
      return Response.json({ error: 'Builder profile not found' }, { status: 404 });
    }
    const builder = profiles[0];

    // Approve the storefront
    await sb.entities.UserProfile.update(builder_profile_id, { is_approved: true });

    // Notify the builder (non-blocking - don't fail approval if email fails)
    let emailSent = false;
    if (builder.email) {
      try {
        await sb.integrations.Core.SendEmail({
          to: builder.email,
          from_name: 'Stringed Collective',
          template_name: 'BuilderApproved',
          variables: {
            first_name: builder.first_name || builder.display_name || builder.business_name || 'there',
            business_name: builder.business_name || builder.display_name || 'your workshop',
            storefront_url: `${APP_URL}/BuilderProfile?id=${builder.id}`,
          },
          category: 'transactional',
        });
        emailSent = true;
      } catch (emailErr) {
        console.error('approveBuilder: email send failed:', emailErr);
      }
    }

    return Response.json({ success: true, sent_email: emailSent });
  } catch (error) {
    console.error('approveBuilder error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});