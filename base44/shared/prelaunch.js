// Site-wide pre-launch switch.
// While it is on, only admins may start checkout or send custom build requests.
// Fails closed: a missing or unreadable setting counts as pre-launch.

export async function getPrelaunchMode(base44) {
  try {
    const { items } = await base44.asServiceRole.entities.PlatformSetting.filter(
      { config_key: 'default' },
      { limit: 1 }
    );
    const setting = items[0];
    if (!setting) return true;
    return setting.prelaunch_mode !== false;
  } catch {
    return true;
  }
}

export async function prelaunchBlocks(base44, user) {
  if (user?.role === 'admin') return false;
  return await getPrelaunchMode(base44);
}

export function prelaunchResponse() {
  return Response.json(
    { error: 'Stringed Collective is not open for orders yet. Checkout opens at launch.' },
    { status: 403 }
  );
}