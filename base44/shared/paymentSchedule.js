export const PAYMENT_SCHEDULE_LABELS = {
  full_upfront: 'Full payment upfront',
  deposit_then_completion: 'Deposit now, balance at completion',
};

export function paymentScheduleLabel(value) {
  if (!value) return '';
  return PAYMENT_SCHEDULE_LABELS[value] || value;
}

// Replaces raw payment_schedule codes that were already baked into stored policy text
export function cleanPolicyText(text) {
  if (!text) return text;
  return Object.entries(PAYMENT_SCHEDULE_LABELS).reduce(
    (out, [code, label]) => out.split(code).join(label),
    text
  );
}