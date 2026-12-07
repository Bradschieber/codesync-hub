import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

/**
 * Sets User.builder_profile_id from the builder's UserProfile record.
 *
 * Modes:
 *   { profile_id }  — set the field for the owner of one profile (workflow path)
 *   { backfill: true } — set it for every existing builder profile
 *
 * The field is write-locked on the User entity, so only the service role
 * (used here) can write it. Admin-only.
 */
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    const { profile_id, backfill } = body;
    const sb = base44.services || base44.asServiceRole;

    if (profile_id) {
      const profiles = await sb.entities.UserProfile.filter({ id: profile_id });
      if (!profiles.length) return Response.json({ error: 'Builder profile not found' }, { status: 404 });
      const profile = profiles[0];
      if (!profile.user_id) {
        return Response.json({ error: 'Builder profile has no user_id' }, { status: 400 });
      }
      await base44.asServiceRole.entities.User.update(profile.user_id, {
        builder_profile_id: profile.id,
      });
      return Response.json({
        success: true,
        mode: 'single',
        user_id: profile.user_id,
        builder_profile_id: profile.id,
      });
    }

    if (!body.backfill) {
      return Response.json({ error: 'Provide profile_id or backfill: true' }, { status: 400 });
    }

    // Backfill: map every UserProfile to its owning User record.
    const profiles = await base44.asServiceRole.entities.UserProfile.list('-created_date', 1000);
    const users = await base44.asServiceRole.entities.User.list();

    const userById = new Map();
    for (const u of users) userById.set(u.id, u);

    let updated = 0;
    let alreadySet = 0;
    let missingUser = 0;
    const missingProfiles = [];
    const errors = [];

    for (const profile of profiles) {
      if (!profile.user_id) {
        missingUser += 1;
        missingProfiles.push({ profile_id: profile.id, business_name: profile.business_name || null });
        continue;
      }
      const target = userById.get(profile.user_id);
      if (!target) {
        missingUser += 1;
        missingProfiles.push({ profile_id: profile.id, user_id: profile.user_id });
        continue;
      }
      if (target.builder_profile_id === profile.id) {
        alreadySet += 1;
        continue;
      }
      try {
        await base44.asServiceRole.entities.User.update(profile.user_id, {
          builder_profile_id: profile.id,
        });
        updated += 1;
      } catch (err) {
        errors.push({ profile_id: profile.id, user_id: profile.user_id, error: err.message });
      }
    }

    return Response.json({
      success: true,
      mode: 'backfill',
      profiles_checked: profiles.length,
      updated,
      already_set: alreadySet,
      profiles_without_user: missingUser,
      missing_profiles: missingProfiles,
      errors,
    });
  } catch (error) {
    console.error('syncBuilderProfileId error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});