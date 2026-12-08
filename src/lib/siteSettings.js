import { base44 } from '@/api/base44Client';

// The pre-launch switch is the one setting a public page needs. Cached so the
// gate and the noindex tag ask once per session instead of on every render.
let cache = null;

export function loadSiteSettings() {
  if (!cache) {
    cache = base44.functions
      .invoke('getSiteSettings', {})
      .then((res) => ({ prelaunch_mode: res?.data?.prelaunch_mode !== false }))
      .catch(() => ({ prelaunch_mode: true }));
  }
  return cache;
}

export function clearSiteSettingsCache() {
  cache = null;
}