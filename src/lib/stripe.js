import { useEffect, useState } from "react";
import { loadStripe } from "@stripe/stripe-js";
import { base44 } from "@/api/base44Client";

// One Stripe instance for every payment form in the app, built from the
// publishable key saved in Site settings. No key is hard-coded and there is no
// placeholder fallback: when no key is configured, the forms show a setup notice.
let stripePromise = null;

export function getStripePromise() {
  if (!stripePromise) {
    stripePromise = base44.functions
      .invoke("getStripePublishableKey", {})
      .then((res) => res?.data?.publishableKey || null)
      .then((key) => (key ? loadStripe(key) : null))
      .catch(() => null);
  }
  return stripePromise;
}

export function clearStripe() {
  stripePromise = null;
}

export function useStripePromise() {
  const promise = getStripePromise();
  const [state, setState] = useState({ ready: false, missing: false });

  useEffect(() => {
    let active = true;
    promise.then((stripe) => {
      if (active) setState({ ready: true, missing: !stripe });
    });
    return () => {
      active = false;
    };
  }, [promise]);

  return { stripePromise: promise, ready: state.ready, missing: state.missing };
}