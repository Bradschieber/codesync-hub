import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { paymentsStatus } from "@/lib/checklist";
import { syncStripeStatus } from "@/lib/stripeSync";
import { CreditCard, CheckCircle2, Clock, AlertCircle, ExternalLink, RefreshCw } from "lucide-react";

const NAVY = "#1B2B4B";

// Stripe requirement keys, in the builder's words.
const REQUIREMENT_LABELS = {
  // Your name and identity
  "individual.first_name": "Your name",
  "individual.last_name": "Your name",
  "individual.dob.day": "Date of birth",
  "individual.dob.month": "Date of birth",
  "individual.dob.year": "Date of birth",
  "individual.id_number": "Social Security number",
  "individual.ssn_last_4": "Social Security number",
  "individual.verification.document": "Photo ID",
  "individual.verification.additional_document": "A second ID document",
  // Contact details
  "individual.email": "Your email",
  "individual.phone": "Your phone number",
  "individual.address.line1": "Home address",
  "individual.address.line2": "Home address",
  "individual.address.city": "Home address",
  "individual.address.state": "Home address",
  "individual.address.postal_code": "Home address",
  "individual.address.country": "Home address",
  // Payouts
  external_account: "Bank account for payouts",
  external_accounts: "Bank account for payouts",
  // Business
  "business_profile.name": "Your business name",
  "business_profile.url": "Your website or business page",
  "business_profile.mcc": "Business category",
  "business_profile.product_description": "What you sell",
  "business_profile.support_phone": "A support phone number",
  // Terms
  "tos_acceptance.date": "Stripe terms acceptance",
  "tos_acceptance.ip": "Stripe terms acceptance",
};

function labelFor(key) {
  if (REQUIREMENT_LABELS[key]) return REQUIREMENT_LABELS[key];
  const last = key.split(".").pop().replace(/_/g, " ");
  return last.charAt(0).toUpperCase() + last.slice(1);
}

function dueLabels(requirements) {
  if (!requirements) return [];
  const keys = [...(requirements.currently_due || []), ...(requirements.past_due || [])];
  return [...new Set(keys.map(labelFor))];
}

export default function StripeConnectOnboarding({ profile, onStatusUpdate }) {
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(!!profile?.stripe_account_id);
  const [requirements, setRequirements] = useState(null);

  // Every visit to the payments screen re-reads the account from Stripe, so the
  // status here never waits on the webhook.
  useEffect(() => {
    if (!profile?.stripe_account_id) {
      setSyncing(false);
      return;
    }
    let active = true;
    (async () => {
      const result = await syncStripeStatus();
      if (!active) return;
      if (result?.fields) onStatusUpdate?.(result.fields);
      setRequirements(result?.requirements || null);
      setSyncing(false);
    })();
    return () => { active = false; };
  }, [profile?.stripe_account_id]);

  const status = paymentsStatus(profile);
  const due = dueLabels(requirements);
  const detailsSubmitted = profile?.details_submitted === true;

  const config = {
    not_started: {
      icon: CreditCard,
      iconColor: "#6B7280",
      bg: "#F9FAFB",
      border: "#E5E7EB",
      title: "Connect your Stripe account to enable payments",
      description: "To accept payments and receive payouts from sales on Stringed Collective, you need to connect a Stripe account. This takes about 5 minutes.",
      cta: "Connect Stripe Account",
    },
    in_progress: {
      icon: detailsSubmitted ? AlertCircle : Clock,
      iconColor: "#9B1B30",
      bg: "#FFFBEB",
      border: "#E08894",
      title: detailsSubmitted ? "Stripe still needs a few details" : "Stripe setup isn't finished yet",
      description: detailsSubmitted
        ? "Stripe has your details but can't enable payments until the items below are complete."
        : "You started connecting your Stripe account but haven't finished yet. Complete the onboarding to enable payouts.",
      cta: "Continue Stripe Setup",
    },
    connected: {
      icon: CheckCircle2,
      iconColor: "#059669",
      bg: "#F0FDF4",
      border: "#BBF7D0",
      title: "Stripe account connected",
      description: "Your Stripe account is active and payouts are enabled. You'll receive funds from sales directly to your bank account.",
      cta: null,
    },
  }[status];

  const Icon = config.icon;

  async function handleConnect() {
    setLoading(true);
    const response = await base44.functions.invoke("createStripeConnectOnboardingLink", {
      return_url: window.location.origin,
      // Come back to this payments screen so the status check re-runs on arrival.
      return_path: "/BuilderChecklistItem?item=payments&stripe_return=1",
    });
    window.location.href = response.data.url;
  }

  return (
    <div
      className="border p-5 mb-6"
      style={{ borderColor: config.border, backgroundColor: config.bg }}
    >
      <div className="flex items-start gap-4">
        <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0" style={{ backgroundColor: "rgba(255,255,255,0.7)" }}>
          <Icon className="w-5 h-5" style={{ color: config.iconColor }} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold mb-1" style={{ color: "#1A1A1A" }}>{config.title}</p>
          <p className="text-xs leading-relaxed mb-3" style={{ color: "#5A5A5A" }}>{config.description}</p>

          {syncing && (
            <p className="text-xs flex items-center gap-1.5 mb-3" style={{ color: "#9A9A9A" }}>
              <RefreshCw className="w-3 h-3 animate-spin" /> Checking your Stripe status...
            </p>
          )}

          {status === "in_progress" && (
            <div className="mb-3 px-3 py-2.5" style={{ backgroundColor: "rgba(255,255,255,0.75)", border: "1px solid rgba(155,27,48,0.2)" }}>
              {due.length > 0 ? (
                <>
                  <p className="text-xs font-semibold mb-1" style={{ color: "#7A1526" }}>Stripe still needs:</p>
                  <ul className="text-xs space-y-0.5" style={{ color: "#5A5A5A" }}>
                    {due.slice(0, 6).map((label) => <li key={label}>- {label}</li>)}
                  </ul>
                  {due.length > 6 && (
                    <p className="text-xs mt-1" style={{ color: "#9A9A9A" }}>and {due.length - 6} more</p>
                  )}
                </>
              ) : (
                <p className="text-xs leading-relaxed" style={{ color: "#5A5A5A" }}>
                  {syncing ? "Checking with Stripe..." : "Stripe didn't list anything specific yet. Continue setup to see what's left."}
                </p>
              )}
            </div>
          )}

          {status === "in_progress" && requirements?.disabled_reason && (
            <p className="text-xs mb-3" style={{ color: "#7A1526" }}>
              Stripe has paused your account: {String(requirements.disabled_reason).replace(/_/g, " ")}.
            </p>
          )}

          {config.cta && (
            <p className="text-xs leading-relaxed mb-3" style={{ color: "#5A5A5A" }}>
              Stripe will ask for your details and bank account, then show a Review and submit page. You're done when you click Agree and submit and come back here.
            </p>
          )}

          {config.cta && (
            <button
              onClick={handleConnect}
              disabled={loading}
              className="flex items-center gap-2 text-sm font-semibold px-4 py-2.5 text-white transition-colors disabled:opacity-60"
              style={{ backgroundColor: NAVY }}
              onMouseEnter={e => !loading && (e.currentTarget.style.backgroundColor = "#152038")}
              onMouseLeave={e => !loading && (e.currentTarget.style.backgroundColor = NAVY)}
            >
              {loading ? (
                <><RefreshCw className="w-4 h-4 animate-spin" /> Connecting...</>
              ) : (
                <><ExternalLink className="w-4 h-4" /> {config.cta}</>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}