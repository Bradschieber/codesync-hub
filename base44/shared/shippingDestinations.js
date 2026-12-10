/**
 * Where an order may ship. Mirrors the country list the buyer sees at checkout
 * (src/lib/countries.js) and the destinations Stripe Tax can calculate for.
 */
export const SUPPORTED_SHIPPING_COUNTRIES = [
  'US', 'CA', 'GB', 'AU', 'NZ', 'JP', 'SG',
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU',
  'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE',
];

export function isSupportedCountry(code) {
  return SUPPORTED_SHIPPING_COUNTRIES.includes(String(code || '').toUpperCase());
}

/** A builder who has not ticked Ships Internationally ships within the US only. */
export function builderShipsToCountry(builder, country) {
  const code = String(country || '').toUpperCase();
  if (!isSupportedCountry(code)) return false;
  if (builder?.ships_internationally) return true;
  return code === 'US';
}