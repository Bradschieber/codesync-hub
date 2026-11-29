import { secrets } from 'base44:runtime';

/**
 * Normalizes a phone number typed in any common format to E.164.
 * "(630) 204-4451", "630-204-4451", "6302044451" and "+1 630 204 4451"
 * all become "+16302044451".
 */
export function normalizePhoneToE164(input) {
  if (!input) return '';
  const raw = String(input).trim();
  if (raw.startsWith('+')) {
    const digits = raw.slice(1).replace(/\D/g, '');
    return digits ? `+${digits}` : '';
  }
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length === 11 && digits.startsWith('1')) return `+${digits}`;
  return digits ? `+${digits}` : '';
}

export function isValidE164(phone) {
  return /^\+[1-9]\d{7,14}$/.test(phone || '');
}

/**
 * Sends an SMS through the app's registered Twilio sender.
 * @returns {Promise<{ok: boolean, error?: string}>}
 */
export async function sendSms(toPhone, text) {
  const accountSid = secrets.get('TWILIO_ACCOUNT_SID');
  const authToken = secrets.get('TWILIO_AUTH_TOKEN');
  const fromPhone = secrets.get('TWILIO_PHONE_NUMBER');
  if (!accountSid || !authToken || !fromPhone) {
    console.error('Twilio credentials not fully configured — skipping SMS');
    return { ok: false, error: 'not_configured' };
  }

  const url = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`;
  const auth = btoa(`${accountSid}:${authToken}`);
  const body = new URLSearchParams({ From: fromPhone, To: toPhone, Body: text });

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: body.toString(),
    signal: AbortSignal.timeout(15000),
  });

  if (!res.ok) {
    const errText = await res.text();
    console.error('Twilio SMS failed:', errText);
    return { ok: false, error: errText };
  }
  return { ok: true };
}