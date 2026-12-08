import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Admin-only: turns the site-wide pre-launch switch on or off.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') {
      return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    const { prelaunch_mode } = await req.json().catch(() => ({}));
    const on = prelaunch_mode !== false;

    const sb = base44.asServiceRole.entities;
    const { items } = await sb.PlatformSetting.filter({ config_key: 'default' }, { limit: 1 });
    const setting = items[0]
      ? await sb.PlatformSetting.update(items[0].id, { prelaunch_mode: on })
      : await sb.PlatformSetting.create({ config_key: 'default', prelaunch_mode: on });

    return Response.json({ prelaunch_mode: setting.prelaunch_mode !== false });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}