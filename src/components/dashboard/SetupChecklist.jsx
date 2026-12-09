import { useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Check, ArrowRight, Clock, CreditCard, AlertCircle } from "lucide-react";
import LegalAcceptanceBlock from "@/components/legal/LegalAcceptanceBlock";
import LegalLink from "@/components/legal/LegalLink";
import { LEGAL_URLS, LEGAL_VERSIONS, logLegalAcceptance } from "@/lib/legalConfig";
import { buildChecklist, paymentsConnected, paymentsStatus, paymentsItemVisible, REVIEW_TIMEFRAME } from "@/lib/checklist";
import { track } from "@/lib/analytics";

const NAVY = "#1B2B4B";

function StatusPill({ done }) {
  return (
    <span className="text-xs font-semibold flex-shrink-0" style={{ color: done ? "#4A9A6A" : "#B0AAA2" }}>
      {done ? "Done" : "Not started"}
    </span>
  );
}

const PAYMENT_PILLS = {
  connected: { label: "Connected", color: "#4A9A6A" },
  in_progress: { label: "In progress", color: "#9B1B30" },
  not_started: { label: "Not started", color: "#B0AAA2" },
};

function PaymentsPill({ status }) {
  const pill = PAYMENT_PILLS[status] || PAYMENT_PILLS.not_started;
  return (
    <span className="text-xs font-semibold flex-shrink-0" style={{ color: pill.color }}>
      {pill.label}
    </span>
  );
}

function CheckCircle({ done }) {
  return (
    <div
      className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
      style={{ backgroundColor: done ? "#4A9A6A" : "#EDEAE4" }}
    >
      {done ? <Check className="w-3 h-3 text-white" /> : <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: "#C8C4BC" }} />}
    </div>
  );
}

function ItemBody({ item }) {
  return (
    <>
      <CheckCircle done={item.done} />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold" style={{ color: "#1A1A1A" }}>{item.title}</p>
        <p className="text-xs leading-relaxed mt-0.5" style={{ color: "#5A5A5A" }}>{item.desc}</p>
        {item.time && (
          <p className="text-xs mt-1 flex items-center gap-1" style={{ color: "#9A9A9A" }}>
            <Clock className="w-3 h-3" /> {item.time}
          </p>
        )}
        {item.note && (
          <p className="text-xs mt-1 leading-relaxed" style={{ color: "#9A9A9A" }}>{item.note}</p>
        )}
      </div>
    </>
  );
}

function ItemRow({ item }) {
  if (item.key === "build") {
    return (
      <div className="flex items-start gap-3 px-6 py-4" style={{ borderTop: "1px solid #F2EFEA" }}>
        <ItemBody item={item} />
        <div className="flex flex-col items-end gap-1 flex-shrink-0">
          <StatusPill done={item.done} />
          <div className="flex items-center gap-2 flex-wrap justify-end">
            {(item.links || []).map((link, i) => (
              <span key={link.to} className="flex items-center gap-2">
                {i > 0 && <span className="text-xs" style={{ color: "#C0BBB3" }}>or</span>}
                <Link to={link.to} className="text-xs font-semibold underline" style={{ color: NAVY }}>
                  {link.label}
                </Link>
              </span>
            ))}
          </div>
          {item.nudge && (
            <p className="text-xs text-right leading-relaxed" style={{ color: "#9A9A9A" }}>{item.nudge}</p>
          )}
        </div>
      </div>
    );
  }
  return (
    <Link
      to={item.to || `/BuilderChecklistItem?item=${item.key}`}
      className="flex items-start gap-3 px-6 py-4 transition-colors"
      style={{ borderTop: "1px solid #F2EFEA" }}
      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#FAFAF8")}
      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
    >
      <ItemBody item={item} />
      <div className="flex items-center gap-2 flex-shrink-0">
        <StatusPill done={item.done} />
        <ArrowRight className="w-4 h-4" style={{ color: "#C0BBB3" }} />
      </div>
    </Link>
  );
}

export default function SetupChecklist({ profile, referenceCount = 0, productCount = 0, specsSaved = false, onUpdated }) {
  const [legalChecked, setLegalChecked] = useState({ terms_of_use: false, builder_terms: false });
  const [submitting, setSubmitting] = useState(false);

  const { required, optional, requiredDone, requiredTotal, readyToSubmit } = buildChecklist(profile, {
    referenceCount,
    productCount,
    specsSaved,
  });
  const submitted = !!profile?.onboarding_submitted_at;
  const paymentsDone = paymentsConnected(profile);
  const paymentStatus = paymentsStatus(profile);
  const showPayments = paymentsItemVisible(profile);
  const canSubmit = readyToSubmit && legalChecked.terms_of_use && legalChecked.builder_terms && !submitting;

  async function handleSubmit() {
    setSubmitting(true);
    try {
      const user = await base44.auth.me();
      await logLegalAcceptance(base44, {
        user,
        agreementType: "builder_account_creation",
        checkboxLabels: ["I agree to the Terms of Use.", "I agree to the Builder Terms."],
        documentUrls: [LEGAL_URLS.terms_of_use, LEGAL_URLS.builder_terms],
        versions: {
          terms_of_use: LEGAL_VERSIONS.terms_of_use,
          builder_terms: LEGAL_VERSIONS.builder_terms,
        },
        sourceScreen: "Dashboard/SetupChecklist",
      });
      const now = new Date().toISOString();
      const updated = await base44.entities.UserProfile.update(profile.id, {
        onboarding_submitted_at: now,
        onboarding_last_activity_at: now,
      });
      track.builder.onboardingCompleted({ business_name: profile.business_name, user_id: profile.user_id });
      onUpdated?.(updated);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mb-6 border" style={{ borderColor: "#D8D4CC", backgroundColor: "#FFFFFF", boxShadow: "0 8px 24px rgba(27,43,75,0.12)" }}>
      <div className="px-6 pt-6 pb-5">
        <h2 className="text-xl font-bold mb-1" style={{ color: "#1A1A1A" }}>Finish setting up to go live</h2>
        <p className="text-sm leading-relaxed" style={{ color: "#5A5A5A" }}>
          Complete these in any order. When the required items are done, submit your storefront for review.
        </p>
        <div className="flex items-center gap-3 mt-4">
          <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: "#EDEAE4" }}>
            <div
              className="h-1.5 rounded-full transition-all"
              style={{ width: `${(requiredDone / requiredTotal) * 100}%`, backgroundColor: "#4A9A6A" }}
            />
          </div>
          <span className="text-xs font-semibold flex-shrink-0" style={{ color: "#5A5A5A" }}>
            {requiredDone} of {requiredTotal} required
          </span>
        </div>
      </div>

      <div className="px-6 pt-4 pb-2" style={{ borderTop: "1px solid #F2EFEA" }}>
        <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: "#9A9A9A" }}>Required before submitting</p>
      </div>
      {required.map((item) => <ItemRow key={item.key} item={item} />)}

      <div className="px-6 pt-4 pb-2" style={{ borderTop: "1px solid #F2EFEA" }}>
        <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: "#9A9A9A" }}>Optional</p>
      </div>
      {optional.map((item) => <ItemRow key={item.key} item={item} />)}

      {profile?.is_approved ? null : submitted ? (
        <div className="px-6 py-5" style={{ borderTop: "1px solid #F2EFEA", backgroundColor: "#F4FBF6" }}>
          <div className="flex items-start gap-3">
            <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5" style={{ backgroundColor: "#4A9A6A" }}>
              <Check className="w-3 h-3 text-white" />
            </div>
            <div>
              <p className="text-sm font-bold" style={{ color: "#1A5A3A" }}>Submitted for review</p>
              <p className="text-xs leading-relaxed mt-1" style={{ color: "#3A6A4A" }}>
                We review every storefront before it goes live to keep quality high for buyers. We'll be in touch within {REVIEW_TIMEFRAME}. You can keep editing your storefront while you wait.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="px-6 py-5" style={{ borderTop: "1px solid #F2EFEA", backgroundColor: "#FAFAF8" }}>
          <p className="text-sm font-bold mb-1" style={{ color: "#1A1A1A" }}>Submit for review</p>
          <p className="text-xs leading-relaxed mb-4" style={{ color: "#5A5A5A" }}>
            We review every storefront before it goes live to keep quality high for buyers. We'll be in touch within {REVIEW_TIMEFRAME}. You can keep editing your storefront while you wait.
          </p>
          <LegalAcceptanceBlock
            checkboxes={[
              { id: "terms_of_use", label: <>I agree to the <LegalLink href={LEGAL_URLS.terms_of_use}>Terms of Use</LegalLink>.</> },
              { id: "builder_terms", label: <>I agree to the <LegalLink href={LEGAL_URLS.builder_terms}>Builder Terms</LegalLink>.</> },
            ]}
            checked={legalChecked}
            onChange={(id, val) => setLegalChecked((prev) => ({ ...prev, [id]: val }))}
            smallPrint="By submitting for review, you agree to the Terms of Use and Builder Terms."
          />
          <button
            type="button"
            onClick={handleSubmit}
            disabled={!canSubmit}
            className="mt-4 flex items-center gap-2 text-sm font-semibold px-7 py-3 text-white transition-all"
            style={{ backgroundColor: canSubmit ? NAVY : "#AAAAAA", letterSpacing: "0.01em" }}
          >
            {submitting ? "Submitting..." : <>Submit for review <ArrowRight className="w-4 h-4" /></>}
          </button>
          {!readyToSubmit && (
            <p className="text-xs mt-2 flex items-center gap-1.5" style={{ color: "#9A9A9A" }}>
              <AlertCircle className="w-3.5 h-3.5" /> Finish the required items above to submit.
            </p>
          )}
        </div>
      )}

      {showPayments && (
        <>
          <div className="px-6 pt-4 pb-2" style={{ borderTop: "1px solid #F2EFEA" }}>
            <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: "#9A9A9A" }}>Payments</p>
          </div>
          <Link
            to="/BuilderChecklistItem?item=payments"
            className="flex items-start gap-3 px-6 py-4 transition-colors"
            style={{ borderTop: "1px solid #F2EFEA" }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#FAFAF8")}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
          >
            <CheckCircle done={paymentsDone} />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold flex items-center gap-1.5" style={{ color: "#1A1A1A" }}>
                <CreditCard className="w-3.5 h-3.5" style={{ color: NAVY }} /> Connect payments
              </p>
              <p className="text-xs leading-relaxed mt-0.5" style={{ color: "#5A5A5A" }}>
                Connect your Stripe account so you can get paid. Connecting now, or after your storefront is approved, are both fine. Required before you can accept orders.
              </p>
              <p className="text-xs mt-1 flex items-center gap-1" style={{ color: "#9A9A9A" }}>
                <Clock className="w-3 h-3" /> About 10 minutes
              </p>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <PaymentsPill status={paymentStatus} />
              <ArrowRight className="w-4 h-4" style={{ color: "#C0BBB3" }} />
            </div>
          </Link>
        </>
      )}
    </div>
  );
}