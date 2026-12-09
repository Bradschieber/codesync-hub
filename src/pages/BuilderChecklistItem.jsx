import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { ArrowLeft, ArrowRight, Clock, Building2 } from "lucide-react";
import PoliciesEditor from "@/components/dashboard/PoliciesEditor";
import ReferencesSection from "@/components/dashboard/ReferencesSection";
import NotificationPreferences from "@/components/dashboard/NotificationPreferences";
import MediaUploader from "@/components/dashboard/MediaUploader";
import LogoUploader from "@/components/dashboard/LogoUploader";
import StoryEditor from "@/components/builder/StoryEditor";
import CustomBuildOptionsPanel from "@/components/builder/CustomBuildOptionsPanel";
import StripeConnectOnboarding from "@/components/builder/StripeConnectOnboarding";
import StripeExplainerFAQ from "@/components/builder/StripeExplainerFAQ";
import LegalAcceptanceBlock from "@/components/legal/LegalAcceptanceBlock";
import { LEGAL_URLS, LEGAL_VERSIONS, logLegalAcceptance } from "@/lib/legalConfig";
import { businessDetailsDone } from "@/lib/checklist";
import { INSTRUMENT_CATEGORIES, normalizeInstrumentCategory } from "@/lib/specOptions";
import { sendSmsWelcome, SMS_WELCOME_ERROR } from "@/lib/smsWelcome";
import { normalizePhoneToE164, isValidPhoneE164 } from "@/lib/phone";

const NAVY = "#1B2B4B";

const SMS_SOFT_NOTE =
  "We couldn't send a test text to this number. Your preferences are saved. Double-check the number, or we'll follow up.";

const ITEM_META = {
  policies: {
    title: "Shop policies",
    intro: "Returns, warranty, and shipping. Mostly picking from a list.",
    time: "About 5 minutes",
  },
  business: {
    title: "Business and shipping details",
    intro: "Years building, instruments per year, typical build time, and your ship-from address.",
    time: "About 3 minutes",
  },
  references: {
    title: "References",
    intro: "From past buyers, or a builder, teacher or shop who knows your work.",
    time: "About 5 minutes",
  },
  notifications: {
    title: "Notification preferences",
    intro: "How you want to hear about messages, quote requests, and orders.",
    time: "About 1 minute",
  },
  story: {
    title: "Your story",
    intro: "At least two sentences about you and your work. This is what buyers read first on your storefront.",
    time: "About 5 minutes",
  },
  options: {
    title: "Custom build options",
    intro: "Pick the woods, hardware, pickups and finishes you actually build with. Buyers only see what you select here.",
    time: "About 10 minutes",
  },
  photos: {
    title: "Add more photos",
    intro: "Your logo and a fuller workshop gallery. Optional, but storefronts with more photos earn more trust.",
  },
  presence: {
    title: "Online presence",
    intro: "Your website and social media links.",
  },
  payments: {
    title: "Connect payments",
    intro: "Connect your Stripe account so you can get paid. Required before you can accept orders.",
    time: "About 10 minutes",
  },
};

const INPUT_STYLE = { borderColor: "#DEDBD6", backgroundColor: "#FFFFFF" };

function Field({ label, hint, children }) {
  return (
    <div>
      <label className="block text-xs font-semibold mb-1" style={{ color: "#5A5A5A" }}>{label}</label>
      {hint && <p className="text-xs mb-2" style={{ color: "#9A9A9A" }}>{hint}</p>}
      {children}
    </div>
  );
}

export default function BuilderChecklistItem() {
  const navigate = useNavigate();
  const item = new URLSearchParams(window.location.search).get("item");
  const meta = ITEM_META[item];

  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [policyConfirmed, setPolicyConfirmed] = useState(false);
  const [phoneError, setPhoneError] = useState(null);
  const [smsNote, setSmsNote] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const u = await base44.auth.me();
        const profiles = await base44.entities.UserProfile.filter({ user_id: u.id });
        if (profiles.length === 0) {
          navigate("/BuilderOnboarding");
          return;
        }
        if (!ITEM_META[item]) {
          navigate("/Dashboard");
          return;
        }
        setProfile(profiles[0]);
        setForm(profiles[0]);
        setLoading(false);
      } catch {
        base44.auth.redirectToLogin(window.location.href);
      }
    })();
  }, []);

  const updateForm = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  async function save(extra = {}) {
    setSaving(true);
    try {
      // storefront_live is admin-only and never part of a builder's own save.
      const payload = { ...form, ...extra };
      delete payload.storefront_live;
      await base44.entities.UserProfile.update(profile.id, payload);
      navigate("/Dashboard");
    } finally {
      setSaving(false);
    }
  }

  async function savePolicies() {
    setSaving(true);
    try {
      const user = await base44.auth.me();
      await logLegalAcceptance(base44, {
        user,
        agreementType: "builder_policy_confirmation",
        checkboxLabels: [
          "I confirm that these builder-defined policies are accurate and understand that the policies shown at the time of purchase will govern the applicable transaction.",
        ],
        documentUrls: [LEGAL_URLS.builder_terms],
        versions: {
          builder_terms: LEGAL_VERSIONS.builder_terms,
          builder_policy_snapshot: new Date().toISOString().slice(0, 10),
        },
        sourceScreen: "Dashboard/ChecklistPolicies",
      });
      const policiesPayload = { ...form, policies_confirmed_at: new Date().toISOString() };
      delete policiesPayload.storefront_live;
      await base44.entities.UserProfile.update(profile.id, policiesPayload);
      navigate("/Dashboard");
    } finally {
      setSaving(false);
    }
  }

  async function saveBusiness() {
    await save({
      shipping_city: form.shipping_city || form.business_city || "",
      shipping_state: form.shipping_state || form.business_state || "",
      shipping_country: form.shipping_country || form.business_country || "",
    });
  }

  async function saveNotifications() {
    if (smsNote) {
      navigate("/Dashboard");
      return;
    }
    const wantsSms = !!form.notify_sms;
    const phone = normalizePhoneToE164(form.notification_phone || "");
    if (wantsSms) {
      const digits = String(form.notification_phone || "").replace(/\D/g, "");
      if (digits.length < 10 || !isValidPhoneE164(phone)) {
        setPhoneError("Enter a full phone number with area code - at least 10 digits.");
        return;
      }
    }
    setPhoneError(null);
    setSaving(true);
    try {
      const prefsPayload = {
        ...form,
        notification_phone: phone,
        notification_prefs_saved_at: new Date().toISOString(),
        sms_welcome_failed_at: null,
        sms_welcome_error: null,
      };
      delete prefsPayload.storefront_live;
      await base44.entities.UserProfile.update(profile.id, prefsPayload);
      if (wantsSms && phone) {
        const sms = await sendSmsWelcome({
          phone,
          first_name: form.first_name || form.display_name,
          shop_name: form.business_name,
        });
        if (!sms.ok) {
          await base44.entities.UserProfile.update(profile.id, {
            sms_welcome_failed_at: new Date().toISOString(),
            sms_welcome_error: sms.error || SMS_WELCOME_ERROR,
          });
          setSmsNote(SMS_SOFT_NOTE);
          setSaving(false);
          return;
        }
      }
      navigate("/Dashboard");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 rounded-full animate-spin" style={{ border: "3px solid #E3E0D8", borderTopColor: NAVY }} />
      </div>
    );
  }

  const businessReady = businessDetailsDone(form);
  const shipFromCity = [form.business_city, form.business_state, form.business_country].filter(Boolean).join(", ");

  const saveDisabled =
    saving ||
    (item === "policies" && !policyConfirmed) ||
    (item === "business" && !businessReady);

  const presetCategories = (form.instrument_types_built || [])
    .map((i) => normalizeInstrumentCategory(i.type))
    .filter((c) => INSTRUMENT_CATEGORIES.includes(c));

  const saveLabel =
    item === "references" || item === "payments" || item === "options" ? "Back to dashboard" : smsNote ? "Continue to dashboard" : "Save and return to dashboard";

  function handleSave() {
    if (item === "policies") return savePolicies();
    if (item === "business") return saveBusiness();
    if (item === "notifications") return saveNotifications();
    if (item === "references" || item === "payments" || item === "options") {
      navigate("/Dashboard");
      return;
    }
    return save();
  }

  return (
    <div style={{ backgroundColor: "#FFFFFF", minHeight: "100vh" }}>
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
        <Link to="/Dashboard" className="inline-flex items-center gap-1.5 text-sm mb-6 hover:opacity-70" style={{ color: NAVY }}>
          <ArrowLeft className="w-4 h-4" /> Back to your dashboard
        </Link>

        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2" style={{ color: "#1A1A1A" }}>{meta.title}</h1>
          <p className="text-base leading-relaxed" style={{ color: "#5A5A5A" }}>{meta.intro}</p>
          {meta.time && (
            <p className="text-xs mt-2 flex items-center gap-1.5" style={{ color: "#9A9A9A" }}>
              <Clock className="w-3.5 h-3.5" /> {meta.time}
            </p>
          )}
        </div>

        {item === "policies" && (
          <div>
            <PoliciesEditor form={form} setForm={setForm} />
            <div className="mt-8 border p-5" style={{ borderColor: "#D8D4CC", backgroundColor: "#FFFFFF" }}>
              <p className="text-sm font-bold mb-1" style={{ color: "#1A1A1A" }}>Confirm your builder policies</p>
              <p className="text-xs mb-4 leading-relaxed" style={{ color: "#7A7A7A" }}>
                These policies set expectations for buyers and will be incorporated into the applicable transaction agreement for custom-build orders.
              </p>
              <div className="grid sm:grid-cols-2 gap-3 mb-5">
                {[
                  ...(form.offers_custom_builds ? [
                    {
                      label: "Deposit policy",
                      value: !form.deposit_required
                        ? "No deposit required"
                        : form.deposit_type === "fixed"
                          ? (form.deposit_fixed_amount ? `$${form.deposit_fixed_amount} deposit required` : "Not set")
                          : (form.deposit_percent ? `${form.deposit_percent}% deposit required` : "Not set"),
                    },
                    { label: "Expected build timeline", value: form.typical_build_time || "Not specified" },
                  ] : []),
                  { label: "Return policy", value: form.returns_accepted === "yes" ? `Returns accepted (${form.return_window_days || "?"}d window)` : form.returns_accepted === "no" ? "No returns" : form.returns_accepted === "case_by_case" ? "Case-by-case" : "Not specified" },
                  { label: "Warranty policy", value: form.warranty_duration || (form.warranty_coverage?.find((c) => c.duration)?.duration ? "Coverage defined" : "Not specified") },
                ].map(({ label, value }) => (
                  <div key={label} className="px-3 py-2" style={{ backgroundColor: "#F7F5F2", border: "1px solid #ECEAE5" }}>
                    <p className="text-xs font-semibold mb-0.5" style={{ color: "#5A5A5A" }}>{label}</p>
                    <p className="text-xs" style={{ color: "#1A1A1A" }}>{value}</p>
                  </div>
                ))}
              </div>
              <LegalAcceptanceBlock
                checkboxes={[{
                  id: "policy_confirm",
                  label: "I confirm that these builder-defined policies are accurate and understand that the policies shown at the time of purchase will govern the applicable transaction.",
                }]}
                checked={{ policy_confirm: policyConfirmed }}
                onChange={(_, val) => setPolicyConfirmed(val)}
                smallPrint="You can update these policies later, but the version shown to the buyer at the time of purchase will apply to that order."
              />
            </div>
          </div>
        )}

        {item === "business" && (
          <div className="space-y-6">
            <div className="border p-5" style={{ borderColor: "#E3E0D8", backgroundColor: "#FFFFFF" }}>
              <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: "#2F3E55" }}>Your experience</p>
              <p className="text-xs mb-4" style={{ color: "#9A9A9A" }}>These figures appear on your storefront and help buyers understand the depth and pace of your work at a glance.</p>
              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Years Building *">
                  <input type="number" min="0" value={form.years_experience ?? ""} onChange={(e) => updateForm("years_experience", e.target.value === "" ? "" : Number(e.target.value))} placeholder="e.g. 12" className="w-full border px-3 py-2.5 text-sm focus:outline-none" style={INPUT_STYLE} />
                </Field>
                <Field label="Instruments Per Year *">
                  <input type="number" min="0" value={form.instruments_per_year ?? ""} onChange={(e) => updateForm("instruments_per_year", e.target.value === "" ? "" : Number(e.target.value))} placeholder="e.g. 10" className="w-full border px-3 py-2.5 text-sm focus:outline-none" style={INPUT_STYLE} />
                </Field>
                {form.offers_custom_builds && (
                  <Field label="Typical Build Time *">
                    <input value={form.typical_build_time || ""} onChange={(e) => updateForm("typical_build_time", e.target.value)} placeholder="e.g. 3-6 months" className="w-full border px-3 py-2.5 text-sm focus:outline-none" style={INPUT_STYLE} />
                  </Field>
                )}
              </div>
            </div>

            <div className="border p-5" style={{ borderColor: "#E3E0D8", backgroundColor: "#FFFFFF" }}>
              <div className="flex items-center gap-2 mb-1">
                <Building2 className="w-4 h-4" style={{ color: NAVY }} />
                <p className="text-xs font-bold uppercase tracking-widest" style={{ color: "#2F3E55" }}>Ship-from address</p>
              </div>
              <p className="text-xs mb-4" style={{ color: "#9A9A9A" }}>
                Where instruments ship from. Used to calculate shipping and print labels - it is never shown on your storefront.
              </p>
              <div className="space-y-4">
                <Field label="Street address *">
                  <input value={form.shipping_address_1 || ""} onChange={(e) => updateForm("shipping_address_1", e.target.value)} placeholder="123 Workshop Lane" className="w-full border px-3 py-2.5 text-sm focus:outline-none" style={INPUT_STYLE} />
                </Field>
                <Field label="Suite / unit (optional)">
                  <input value={form.shipping_address_2 || ""} onChange={(e) => updateForm("shipping_address_2", e.target.value)} placeholder="Suite 4" className="w-full border px-3 py-2.5 text-sm focus:outline-none" style={INPUT_STYLE} />
                </Field>
                <div className="sm:max-w-[220px]">
                  <Field label="ZIP / postal code *">
                    <input value={form.shipping_postal_code || ""} onChange={(e) => updateForm("shipping_postal_code", e.target.value)} placeholder="e.g. 28801" className="w-full border px-3 py-2.5 text-sm focus:outline-none" style={INPUT_STYLE} />
                  </Field>
                </div>
              </div>
              {shipFromCity && (
                <p className="text-xs mt-4" style={{ color: "#9A9A9A" }}>
                  City and region: <span style={{ color: "#4A4A4A" }}>{shipFromCity}</span>. Change it from <Link to="/DashboardProfile" className="underline" style={{ color: NAVY }}>your profile</Link> if it's moved.
                </p>
              )}
            </div>
          </div>
        )}

        {item === "references" && (
          <div className="space-y-4">
            <ReferencesSection profile={profile} />
            <p className="text-xs text-center" style={{ color: "#BBBBBB" }}>References are saved as you add them. Come back anytime.</p>
          </div>
        )}

        {item === "notifications" && (
          <div className="border p-5" style={{ borderColor: "#E3E0D8", backgroundColor: "#FFFFFF" }}>
            <NotificationPreferences form={form} setForm={setForm} error={phoneError} note={smsNote} />
          </div>
        )}

        {item === "story" && (
          <div className="border p-5" style={{ borderColor: "#E3E0D8", backgroundColor: "#FFFFFF" }}>
            <StoryEditor form={form} setForm={setForm} />
          </div>
        )}

        {item === "photos" && (
          <div className="space-y-8">
            <div className="border p-5" style={{ borderColor: "#E3E0D8", backgroundColor: "#FFFFFF" }}>
              <LogoUploader logoUrl={form.logo_url} onChange={(url) => updateForm("logo_url", url)} />
            </div>
            <div className="border p-5" style={{ borderColor: "#E3E0D8", backgroundColor: "#FFFFFF" }}>
              <p className="text-sm font-bold mb-1" style={{ color: "#1A1A1A" }}>Workshop gallery</p>
              <p className="text-xs leading-relaxed mb-4" style={{ color: "#7A7A7A" }}>
                Your bench, a build in progress, your materials, finished work up close. Aim for 4-8 photos.
              </p>
              <MediaUploader
                mediaUrls={form.media_urls || []}
                onChange={(urls) => updateForm("media_urls", urls)}
              />
            </div>
          </div>
        )}

        {item === "options" && (
          <div className="border p-5" style={{ borderColor: "#E3E0D8", backgroundColor: "#FFFFFF" }}>
            <CustomBuildOptionsPanel
              profile={form}
              presetCategories={presetCategories}
              onProfileUpdated={(updated) => setForm((f) => ({ ...f, ...updated }))}
              onSaved={() => navigate("/Dashboard")}
              hideIntro
            />
          </div>
        )}

        {item === "presence" && (
          <div className="border p-5 space-y-4" style={{ borderColor: "#E3E0D8", backgroundColor: "#FFFFFF" }}>
            <Field label="Website">
              <input value={form.website_url || ""} onChange={(e) => updateForm("website_url", e.target.value)} placeholder="https://..." className="w-full border px-3 py-2.5 text-sm focus:outline-none" style={INPUT_STYLE} />
            </Field>
            <Field label="Instagram">
              <input value={form.instagram_url || ""} onChange={(e) => updateForm("instagram_url", e.target.value)} placeholder="https://instagram.com/..." className="w-full border px-3 py-2.5 text-sm focus:outline-none" style={INPUT_STYLE} />
            </Field>
            <Field label="Facebook">
              <input value={form.facebook_url || ""} onChange={(e) => updateForm("facebook_url", e.target.value)} placeholder="https://facebook.com/..." className="w-full border px-3 py-2.5 text-sm focus:outline-none" style={INPUT_STYLE} />
            </Field>
            <Field label="X (Twitter)">
              <input value={form.x_url || ""} onChange={(e) => updateForm("x_url", e.target.value)} placeholder="https://x.com/..." className="w-full border px-3 py-2.5 text-sm focus:outline-none" style={INPUT_STYLE} />
            </Field>
          </div>
        )}

        {item === "payments" && (
          <div className="space-y-6">
            <StripeConnectOnboarding profile={form} onStatusUpdate={(updates) => setForm((f) => ({ ...f, ...updates }))} />
            <StripeExplainerFAQ />
          </div>
        )}

        <div className="flex items-center gap-3 mt-10 pt-6" style={{ borderTop: "1px solid #E8E4DC" }}>
          <button
            type="button"
            onClick={handleSave}
            disabled={saveDisabled}
            className="flex items-center gap-2 text-sm font-semibold px-7 py-3 text-white transition-all"
            style={{ backgroundColor: saveDisabled ? "#AAAAAA" : NAVY, letterSpacing: "0.01em" }}
          >
            {saving ? "Saving..." : <>{saveLabel} <ArrowRight className="w-4 h-4" /></>}
          </button>
          <Link to="/Dashboard" className="text-sm font-medium" style={{ color: "#7A7A7A" }}>
            Cancel
          </Link>
        </div>
        {item === "business" && !businessReady && (
          <p className="text-xs mt-3" style={{ color: "#9A9A9A" }}>Fill in the fields marked * to save this item.</p>
        )}
      </div>
    </div>
  );
}