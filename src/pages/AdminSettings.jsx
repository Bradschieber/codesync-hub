import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ArrowLeft, ShieldCheck, Loader2, CreditCard } from "lucide-react";
import { clearStripe } from "@/lib/stripe";
import { loadSiteSettings, clearSiteSettingsCache } from "@/lib/siteSettings";

const NAVY = "#1B2B4B";

export default function AdminSettings() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [prelaunch, setPrelaunch] = useState(true);
  const [publishableKey, setPublishableKey] = useState("");
  const [keySaving, setKeySaving] = useState(false);
  const [keyMessage, setKeyMessage] = useState("");
  const [error, setError] = useState(null);

  useEffect(() => { init(); }, []);

  async function init() {
    try {
      const u = await base44.auth.me();
      setUser(u);
      if (u?.role === "admin") {
        const settings = await loadSiteSettings();
        setPrelaunch(settings.prelaunch_mode);
        const { items } = await base44.entities.PlatformSetting.filter({ config_key: "default" }, { limit: 1 });
        setPublishableKey(items[0]?.stripe_publishable_key || "");
      }
    } catch {
      setUser(null);
    }
    setLoading(false);
  }

  async function togglePrelaunch() {
    setSaving(true);
    setError(null);
    try {
      const res = await base44.functions.invoke("adminSetPrelaunchMode", { prelaunch_mode: !prelaunch });
      setPrelaunch(res.data?.prelaunch_mode !== false);
      clearSiteSettingsCache();
    } catch (e) {
      setError(e?.response?.data?.error || e?.message || "Could not save the setting.");
    }
    setSaving(false);
  }

  async function savePublishableKey() {
    setKeySaving(true);
    setKeyMessage("");
    try {
      const res = await base44.functions.invoke("adminSetStripePublishableKey", { publishable_key: publishableKey });
      setPublishableKey(res.data?.stripe_publishable_key || publishableKey);
      clearStripe();
      setKeyMessage("Saved. Every payment form now uses this key.");
    } catch (e) {
      setKeyMessage(e?.response?.data?.error || e?.message || "Could not save the key.");
    }
    setKeySaving(false);
  }

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin" style={{ color: NAVY }} />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-24 text-center">
        <p style={{ color: "#5A5A5A" }}>Please sign in to continue.</p>
        <button
          onClick={() => base44.auth.redirectToLogin()}
          className="mt-4 px-5 py-2 text-sm font-semibold text-white"
          style={{ backgroundColor: NAVY }}
        >
          Sign In
        </button>
      </div>
    );
  }

  if (user.role !== "admin") {
    return (
      <div className="max-w-lg mx-auto px-4 py-24 text-center">
        <h1 className="text-xl font-bold mb-2" style={{ color: NAVY }}>Admin access required</h1>
        <p style={{ color: "#5A5A5A" }}>This page is only available to administrators.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#FFFFFF" }}>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <Link to={createPageUrl("AdminDashboard")} className="inline-flex items-center gap-1.5 text-sm mb-6" style={{ color: "#5A5A5A" }}>
          <ArrowLeft className="w-4 h-4" /> Admin Dashboard
        </Link>

        <div className="flex items-center gap-3 mb-2">
          <ShieldCheck className="w-6 h-6" style={{ color: NAVY }} strokeWidth={1.5} />
          <h1 className="text-3xl font-bold tracking-tight" style={{ color: "#1A1A1A" }}>Site Settings</h1>
        </div>
        <p className="text-sm mb-8" style={{ color: "#5A5A5A" }}>Switches that affect the whole marketplace.</p>

        <div className="border" style={{ borderColor: "#E5E8EC" }}>
          <div className="px-6 py-5 flex items-start justify-between gap-6">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wide mb-2" style={{ color: NAVY }}>Pre-launch mode</h2>
              <p className="text-sm leading-relaxed" style={{ color: "#5A5A5A" }}>
                While this is on, signed-out visitors see a Coming Soon page instead of the shop,
                catalog, storefronts and product pages. Signed-in builders and admins see the full
                site. Checkout and custom build requests stay closed to everyone except admins, and
                every page except BuilderLanding, FounderLetter and the legal pages is hidden from
                search engines.
              </p>
              <p className="text-xs mt-3 font-semibold" style={{ color: prelaunch ? "#9B1B30" : "#27AE60" }}>
                {prelaunch ? "Pre-launch is ON" : "Pre-launch is OFF - the site is public"}
              </p>
            </div>
            <button
              type="button"
              onClick={togglePrelaunch}
              disabled={saving}
              aria-label="Toggle pre-launch mode"
              className={`relative w-12 h-6 rounded-full transition-colors flex-shrink-0 disabled:opacity-60 ${prelaunch ? "bg-green-500" : "bg-gray-300"}`}
            >
              <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${prelaunch ? "translate-x-6" : ""}`} />
            </button>
          </div>
          {error && (
            <div className="px-6 py-3 text-sm text-red-600 bg-red-50 border-t" style={{ borderColor: "#FEE2E2" }}>{error}</div>
          )}
        </div>

        <div className="mt-6 border" style={{ borderColor: "#E5E8EC" }}>
          <div className="px-6 py-5">
            <div className="flex items-center gap-2 mb-2">
              <CreditCard className="w-4 h-4" style={{ color: NAVY }} strokeWidth={1.5} />
              <h2 className="text-sm font-bold uppercase tracking-wide" style={{ color: NAVY }}>Stripe publishable key</h2>
            </div>
            <p className="text-sm leading-relaxed" style={{ color: "#5A5A5A" }}>
              Every payment form reads its key from here: stock checkout, the custom-build deposit
              and the final balance. Use the publishable key from your Stripe dashboard that matches
              the mode of your Stripe secret key. Publishable keys are public, so this value is safe
              to store and is never hard-coded in the app. Until a key is saved, payment forms show
              a "card payments are being set up" notice instead of a card field.
            </p>
            <div className="mt-4 flex flex-col sm:flex-row gap-2">
              <input
                value={publishableKey}
                onChange={(e) => { setPublishableKey(e.target.value); setKeyMessage(""); }}
                placeholder="pk_test_..."
                spellCheck={false}
                className="flex-1 px-3 py-2 text-sm border focus:outline-none focus:ring-2"
                style={{ borderColor: "#E5E8EC", color: "#1A1A1A" }}
              />
              <button
                type="button"
                onClick={savePublishableKey}
                disabled={keySaving || !publishableKey.trim()}
                className="px-5 py-2 text-sm font-semibold text-white disabled:opacity-50"
                style={{ backgroundColor: NAVY }}
              >
                {keySaving ? "Saving..." : "Save key"}
              </button>
            </div>
            {keyMessage && (
              <p className="text-xs mt-3" style={{ color: "#5A5A5A" }}>{keyMessage}</p>
            )}
          </div>
        </div>

        <div className="mt-6 px-6 py-5 border" style={{ borderColor: "#E5E8EC", backgroundColor: "#F4F7FB" }}>
          <h2 className="text-sm font-bold uppercase tracking-wide mb-2" style={{ color: NAVY }}>Storefront live switch</h2>
          <p className="text-sm leading-relaxed" style={{ color: "#5A5A5A" }}>
            Each builder's storefront has its own live switch on their page in Builders. A
            storefront and its products appear publicly only when it is approved and live. Turning
            it on or off updates every one of that builder's listings.
          </p>
          <Link to={createPageUrl("AdminAllBuilders")} className="inline-block text-sm font-semibold mt-3" style={{ color: "#9B1B30" }}>
            Manage builders
          </Link>
        </div>
      </div>
    </div>
  );
}