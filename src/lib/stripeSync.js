import { base44 } from "@/api/base44Client";

/**
 * Asks the server to re-read this builder's Stripe Connect account and save it.
 * Returns { status, fields, requirements, account_id } or null if the call fails,
 * so a status refresh can never break the page it runs on.
 */
export async function syncStripeStatus() {
  try {
    const response = await base44.functions.invoke("syncStripeAccountStatus", {});
    return response?.data || null;
  } catch {
    return null;
  }
}