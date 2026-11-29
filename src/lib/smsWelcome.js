import { base44 } from "@/api/base44Client";

export const SMS_WELCOME_ERROR =
  "We couldn't send a text to this number. Please check it and try again.";

/**
 * Sends the one-time SMS opt-in welcome. The backend normalizes the number,
 * texts the registered sender, and records that the welcome went out so it is
 * never sent twice for the same builder.
 */
export async function sendSmsWelcome({ phone, first_name, shop_name }) {
  if (!phone) return { ok: true };
  try {
    const res = await base44.functions.invoke("sendSmsWelcome", {
      phone,
      first_name,
      shop_name,
    });
    if (res.data?.success === false) return { ok: false, error: SMS_WELCOME_ERROR };
    return { ok: true };
  } catch {
    return { ok: false, error: SMS_WELCOME_ERROR };
  }
}