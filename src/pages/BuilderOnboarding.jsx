import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";
import { Check, ArrowRight, ArrowLeft, BookOpen } from "lucide-react";
import StorefrontStylePickers from "../components/builder/StorefrontStylePickers";
import OnboardingProgress from "../components/onboarding/OnboardingProgress";
import OnboardingWelcome from "../components/onboarding/OnboardingWelcome";
import PhotoPoolUploader from "../components/onboarding/PhotoPoolUploader";
import PhotoCropPicker from "../components/onboarding/PhotoCropPicker";
import BuilderCardPreview from "../components/onboarding/BuilderCardPreview";
import StorefrontHeaderPreview from "../components/onboarding/StorefrontHeaderPreview";
import LocationFieldsCompact from "../components/onboarding/LocationFieldsCompact";
import CustomBuildExamples from "../components/dashboard/CustomBuildExamples";
import LegalAcceptanceBlock from "../components/legal/LegalAcceptanceBlock";
import LegalLink from "../components/legal/LegalLink";
import { LEGAL_URLS, LEGAL_VERSIONS, logLegalAcceptance } from "../lib/legalConfig";
import ProductListingForm, { INITIAL_PRODUCT_FORM } from "../components/listings/ProductListingForm";
import { buildProductPayload } from "@/lib/listingPayload";
import CustomBuildOptionsPanel from "../components/builder/CustomBuildOptionsPanel";
import { INSTRUMENT_CATEGORIES, normalizeInstrumentCategory } from "@/lib/specOptions";
import { STORY_PROMPTS } from "@/lib/storyPrompts";
import {
  BANNER_CROP_ASPECT,
  BANNER_EXPORT_WIDTH,
  BANNER_EXPORT_HEIGHT,
  CARD_ASPECT,
  CARD_EXPORT_WIDTH,
  CARD_EXPORT_HEIGHT,
} from "@/lib/storefrontProportions";

const NAVY = "#2F3E55";

// ── Shared UI primitives ────────────────────────────────────────────

function Field({ label, children, hint }) {
  return (
    <div>
      <label className="block text-xs font-semibold mb-1" style={{ color: "#5A5A5A" }}>{label}</label>
      {hint && <p className="text-xs mb-2" style={{ color: "#9A9A9A" }}>{hint}</p>}
      {children}
    </div>
  );
}

function Input({ field, value, onChange, placeholder, type = "text" }) {
  return (
    <input
      type={type}
      value={value || ""}
      onChange={e => onChange(field, type === "number" ? Number(e.target.value) : e.target.value)}
      placeholder={placeholder}
      className="w-full border px-3 py-2.5 text-sm focus:outline-none"
      style={{ borderColor: "#DEDBD6", backgroundColor: "#FFFFFF" }}
    />
  );
}

// Neutral form section
function SectionCard({ children, className = "" }) {
  return (
    <div className={"border p-6 " + className} style={{ borderColor: "#E3E0D8", backgroundColor: "#FFFFFF" }}>
      {children}
    </div>
  );
}

// ── Steps ────────────────────────────────────────────────────────────

const SCREENS = [
  { key: "welcome",    label: "Welcome" },
  { key: "basics",     label: "The basics" },
  { key: "story",      label: "Your story" },
  { key: "photos",     label: "Your photos" },
  { key: "preview",    label: "Storefront preview" },
  { key: "build",      label: "Add your first build" },
  { key: "options",    label: "Your build options" },
  { key: "listing",    label: "Your first listing" },
  { key: "ready",      label: "Shop is set up" },
];

// Where a returning builder lands: first incomplete screen of the new Part 1.
function resumeScreen(p) {
  const hasBasics = !!(
    p.business_name && p.business_city && p.business_country &&
    (p.offers_stock_builds || p.offers_custom_builds)
  );
  if (!hasBasics) return "basics";
  if (!(p.brand_story && p.brand_story.trim())) return "story";
  if (!(p.media_urls || []).length) return "photos";
  return "preview";
}

const INSTRUMENT_TYPES = INSTRUMENT_CATEGORIES;

// The first sentence of the builder's story, used to seed the short intro.
function firstSentence(text) {
  const t = (text || "").trim();
  if (!t) return "";
  const match = t.match(/^[\s\S]*?[.!?](?=\s|$)/);
  return (match ? match[0] : t).trim();
}

// ── Main Component ───────────────────────────────────────────────────

export default function BuilderOnboarding() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({
    is_seller: true,
    account: "seller",
    ships_domestically: true,
  });
  const [screen, setScreen] = useState("welcome");
  const [photoData, setPhotoData] = useState({});
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activePrompt, setActivePrompt] = useState(null);
  const [legalChecked, setLegalChecked] = useState({ privacy_policy: false, terms_of_use: false, builder_terms: false });
  const [legalAcceptanceLogged, setLegalAcceptanceLogged] = useState(false);
  const [listingForm, setListingForm] = useState(INITIAL_PRODUCT_FORM);

  // Part 1 already told us what they build, so the listing starts on that category.
  useEffect(() => {
    if (screen !== "listing") return;
    setListingForm((prev) => {
      if (prev.specifications?.instrumentCategory) return prev;
      const first = (form.instrument_types_built || [])[0]?.type;
      const category = first ? normalizeInstrumentCategory(first) : null;
      if (!category) return prev;
      return { ...prev, specifications: { ...prev.specifications, instrumentCategory: category } };
    });
  }, [screen]);
  const [uploadingListingImage, setUploadingListingImage] = useState(false);
  const [savingListing, setSavingListing] = useState(false);
  const [savingBuild, setSavingBuild] = useState(false);


  useEffect(() => { loadUser(); }, []);

  // Scroll to top whenever the onboarding screen changes
  useEffect(() => { window.scrollTo(0, 0); }, [screen]);

  async function loadUser() {
    try {
      const u = await base44.auth.me();
      setUser(u);
      const profiles = await base44.entities.UserProfile.filter({ user_id: u.id });
      if (profiles.length > 0) {
        const p = profiles[0];
        setProfile(p);
        setForm({ ...p, is_seller: true, account: "seller" });
        setScreen(resumeScreen(p));
        // Returning builders have already accepted terms - pre-check and mark as logged
        setLegalChecked({ privacy_policy: true, terms_of_use: true, builder_terms: true });
        setLegalAcceptanceLogged(true);
      } else {
        setProfile(null);
        setForm({
          is_seller: true,
          account: "seller",
          ships_domestically: true,
          user_id: u.id,
          email: u.email,
          display_name: u.full_name,
        });
      }
    } catch {
      base44.auth.redirectToLogin(window.location.href);
    }
    setLoading(false);
  }

  async function saveProfile(extraFields = {}) {
    setSaving(true);
    try {
      const onboardingMeta = {
        onboarding_step: screenIdx,
        onboarding_step_name: SCREENS[screenIdx]?.label || "Onboarding",
        onboarding_last_activity_at: new Date().toISOString(),
        ...extraFields,
      };
      if (profile) {
        // storefront_live is admin-only and never part of a builder's own save.
        const payload = { ...form, ...onboardingMeta };
        delete payload.storefront_live;
        const updated = await base44.entities.UserProfile.update(profile.id, payload);
        setProfile(updated);
        return updated;
      } else {
        const created = await base44.entities.UserProfile.create({ ...form, ...onboardingMeta });
        setProfile(created);
        setForm(created);
        return created;
      }
    } catch (err) {
      if (err?.status === 401 || err?.status === 403) {
        base44.auth.redirectToLogin("/BuilderOnboarding");
        return;
      }
      throw err;
    } finally {
      setSaving(false);
    }
  }

  async function handleNext() {
    // On the basics screen, log Privacy Policy acceptance (only once)
    if (screen === "basics" && !legalAcceptanceLogged) {
      await logLegalAcceptance(base44, {
        user,
        agreementType: "builder_account_creation",
        checkboxLabels: [
          "I agree to the Privacy Policy.",
        ],
        documentUrls: [LEGAL_URLS.privacy_policy],
        versions: {
          privacy_policy: LEGAL_VERSIONS.privacy_policy,
        },
        sourceScreen: "BuilderOnboarding/Basics",
      });
      setLegalAcceptanceLogged(true);
    }
    if (screen === "photos") {
      const layout = form.banner_image_url ? "showcase" : "classic";
      setForm(f => ({ ...f, storefront_layout: layout }));
      await saveProfile({ storefront_layout: layout });
    } else {
      await saveProfile();
    }
    if (screenIdx < SCREENS.length - 1) setScreen(SCREENS[screenIdx + 1].key);
  }

  async function handleContinueToPart2() {
    await saveProfile();
    setScreen("build");
  }

  async function handleBack() {
    await saveProfile();
    if (screenIdx > 0) setScreen(SCREENS[screenIdx - 1].key);
  }

  async function handleSaveAndExit() {
    await saveProfile();
    navigate(createPageUrl("Dashboard"));
  }

  async function handleGoToChecklist() {
    await saveProfile();
    navigate(createPageUrl("Dashboard"));
  }

  async function createListingFromForm(profileRecord) {
    const target = profileRecord || profile;
    if (!(listingForm.name?.trim() && listingForm.price) || !target) return;
    await base44.entities.Product.create(buildProductPayload(listingForm, {
      profileId: target.id,
      builderName: form.business_name || user?.full_name,
    }));
  }

  // Part 2 runs custom first: description + examples, then build options, then a stock listing.
  async function handleSaveBuild() {
    setSavingBuild(true);
    try {
      const saved = await saveProfile();
      if (form.offers_custom_builds) {
        setScreen("options");
      } else {
        await createListingFromForm(saved);
        setScreen("ready");
      }
    } finally {
      setSavingBuild(false);
    }
  }

  async function handleSaveListing() {
    setSavingListing(true);
    try {
      const saved = await saveProfile();
      await createListingFromForm(saved);
      setScreen("ready");
    } finally {
      setSavingListing(false);
    }
  }

  function afterBuildOptions() {
    setScreen(form.offers_stock_builds ? "listing" : "ready");
  }

  async function handleUploadListingImage(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingListingImage(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    setListingForm(f => ({ ...f, image_urls: [...f.image_urls, file_url] }));
    setUploadingListingImage(false);
    e.target.value = "";
  }

  function removeListingImage(idx) {
    setListingForm(f => ({ ...f, image_urls: f.image_urls.filter((_, i) => i !== idx) }));
  }

  const updateForm = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  function addPhoto(url, dataUrl) {
    setForm(f => {
      const existing = f.media_urls || [];
      if (existing.length >= 3 || existing.includes(url)) return f;
      return { ...f, media_urls: [...existing, url] };
    });
    if (dataUrl) setPhotoData(prev => ({ ...prev, [url]: dataUrl }));
  }

  function removePhoto(url) {
    setForm(f => ({ ...f, media_urls: (f.media_urls || []).filter(u => u !== url) }));
  }

  const shopName = form.business_name?.trim() || null;
  const screenIdx = SCREENS.findIndex(s => s.key === screen);
  const part = (screen === "basics" || screen === "story" || screen === "photos" || screen === "preview") ? 1 : 2;
  const stepOfThree = screen === "basics" ? 1 : screen === "story" ? 2 : screen === "photos" ? 3 : null;
  const part1Complete = screen === "preview" || part === 2;
  // Builders who offer both get a two-step Part 2 (custom builds, then a stock listing).
  const bothModes = !!(form.offers_stock_builds && form.offers_custom_builds);
  const part2Label = !bothModes
    ? null
    : screen === "listing"
      ? "Stock listing · Step 2 of 2"
      : screen === "build" || screen === "options"
        ? "Custom builds · Step 1 of 2"
        : null;
  const nextDisabled = saving
    || (screen === "basics" && (
      !legalChecked.privacy_policy ||
      !form.business_name ||
      !form.business_city ||
      !form.business_country ||
      !(form.offers_stock_builds || form.offers_custom_builds)
    ));
  const buildBoth = !!(form.offers_stock_builds && form.offers_custom_builds);
  const customReady = !!(form.custom_build_description?.trim() || (form.custom_build_examples || []).length > 0);
  const listingReady = !!(listingForm.name?.trim() && listingForm.price);
  const canSaveBuild = !saving && !savingBuild && (form.offers_custom_builds ? customReady : listingReady);
  const canSaveListing = !saving && !savingListing && listingReady;
  const saveBuildLabel = buildBoth ? "Save and continue" : form.offers_custom_builds ? "Save custom builds" : "Save listing";
  const nextLabel =
    screen === "basics" ? "Continue to your story" :
    screen === "story" ? "Continue to photos" :
    screen === "photos" ? "See your storefront" : "Save & Continue";

  if (loading) return (
    <div className="fixed inset-0 flex items-center justify-center" style={{ backgroundColor: "#FFFFFF" }}>
      <div className="w-8 h-8 rounded-full animate-spin" style={{ border: "3px solid #E3E0D8", borderTopColor: NAVY }} />
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: "#FFFFFF" }}>

      {/* ── TOP STEPPER ── */}
      <div className="sticky top-0 z-40" style={{ backgroundColor: "#FFFFFF", borderBottom: "1px solid #E8E5E0" }}>
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between py-4">
            {/* Logo - links back to home */}
            <a href="/" className="flex flex-col flex-shrink-0 group" style={{ lineHeight: 1.1 }}>
              <span className="font-bold text-sm group-hover:opacity-70 transition-opacity" style={{ color: NAVY, letterSpacing: "0.02em" }}>Stringed</span>
              <span className="font-normal text-sm group-hover:opacity-70 transition-opacity" style={{ color: NAVY, letterSpacing: "0.12em" }}>Collective</span>
            </a>

            {/* Right side: help link */}
            <div className="flex items-center gap-4">
              <a
                href="/BuilderQuickStartGuide"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-xs font-medium transition-opacity hover:opacity-70"
                style={{ color: "#8A8A8A" }}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Need help? Quick Start Guide</span>
                <span className="sm:hidden">Guide</span>
              </a>
            </div>
          </div>
          {screen !== "welcome" && (
            <OnboardingProgress
              part={part}
              step={stepOfThree}
              part1Complete={part1Complete}
              part2Label={part2Label}
              part2Done={screen === "ready"}
            />
          )}
        </div>
      </div>

      {/* ── MAIN CONTENT ── */}
      <div className="flex-1 flex flex-col items-center py-12 px-4 sm:px-6">
        <div className={screen === "preview" ? "w-full max-w-3xl" : "w-full max-w-2xl"}>

          {screen === "welcome" && <OnboardingWelcome onStart={() => setScreen("basics")} />}

          {screen === "preview" && (
            <div>
              <div className="mb-8">
                <h1 className="text-3xl font-bold mb-3" style={{ color: "#1A1A1A" }}>Here's your storefront.</h1>
                <p className="text-base leading-relaxed" style={{ color: "#5A5A5A" }}>This is a preview. It isn't public yet. Next, add your first build so buyers have something to explore.</p>
              </div>

              <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: "#9A9A9A" }}>Your storefront</p>
              <StorefrontHeaderPreview builder={form} showStory={true} />

              <div className="mt-8">
                <p className="text-sm font-bold mb-1" style={{ color: "#1A1A1A" }}>This is your builder card</p>
                <p className="text-xs leading-relaxed mb-3" style={{ color: "#7A7A7A" }}>It's how you'll appear on our Meet Our Builders page, where buyers browse and choose which builders to explore.</p>
                <div className="max-w-xs">
                  <BuilderCardPreview builder={form} />
                </div>
              </div>

              <div className="flex items-start gap-2 mt-10">
                <Check className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: "#4A9A6A" }} />
                <p className="text-sm leading-relaxed" style={{ color: "#5A5A5A" }}>Part 1 is saved. Continue to Part 2 now, or come back anytime. Your progress will be waiting on your dashboard.</p>
              </div>

              <div className="flex flex-wrap items-center gap-3 mt-5 pt-6" style={{ borderTop: "1px solid #E8E4DC" }}>
                <button
                  type="button"
                  onClick={handleContinueToPart2}
                  disabled={saving}
                  className="flex items-center gap-2 text-sm font-semibold px-7 py-3 text-white transition-all"
                  style={{ backgroundColor: saving ? "#AAAAAA" : NAVY, letterSpacing: "0.01em" }}
                >
                  {saving ? "Saving..." : <>Continue to Part 2 <ArrowRight className="w-4 h-4" /></>}
                </button>
                <button
                  type="button"
                  onClick={handleSaveAndExit}
                  disabled={saving}
                  className="flex items-center gap-2 text-sm font-medium px-6 py-3 border transition-all"
                  style={{ color: "#7A7A7A", borderColor: "#E0DDD8", backgroundColor: "transparent" }}
                >
                  Finish later
                </button>
                <button
                  type="button"
                  onClick={() => setScreen("basics")}
                  className="flex items-center gap-2 text-sm font-medium px-6 py-3 border transition-all"
                  style={{ color: "#7A7A7A", borderColor: "#E0DDD8", backgroundColor: "transparent" }}
                >
                  Edit something
                </button>
              </div>
            </div>
          )}

          {screen === "ready" && (
            <div>
              <h1 className="text-3xl font-bold mb-3" style={{ color: "#1A1A1A" }}>Your shop is set up.</h1>
              <p className="text-base leading-relaxed mb-8" style={{ color: "#5A5A5A" }}>Nice work. A few more things get you ready to go live. They're on your dashboard as a checklist you can finish in any order, at your own pace.</p>
              <button
                type="button"
                onClick={handleGoToChecklist}
                className="flex items-center gap-2 text-sm font-semibold px-7 py-3 text-white transition-all"
                style={{ backgroundColor: NAVY, letterSpacing: "0.01em" }}
              >
                Go to my checklist <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {screen !== "welcome" && screen !== "preview" && screen !== "ready" && (<>

          {/* Step header */}
          <div className="mb-10">
            {screen === "basics" && <>
              <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: "#AAAA9A", letterSpacing: "0.12em" }}>Part 1 - Step 1 of 3</p>
              <h1 className="text-3xl font-bold mb-3" style={{ color: "#1A1A1A" }}>The basics</h1>
              <p className="text-base leading-relaxed" style={{ color: "#5A5A5A" }}>The essentials buyers see first. You can change any of this later.</p>
            </>}
            {screen === "story" && <>
              <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: "#AAAA9A", letterSpacing: "0.12em" }}>Part 1 - Step 2 of 3</p>
              <h1 className="text-3xl font-bold mb-3" style={{ color: "#1A1A1A" }}>Your story</h1>
              <p className="text-base leading-relaxed" style={{ color: "#5A5A5A" }}>Buyers want to know who's building their instrument. A few honest sentences about how you got started, what you build, and what makes your work yours is plenty. Aim for 3 to 6 sentences. You can expand it anytime.</p>
            </>}
            {screen === "photos" && <>
              <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: "#AAAA9A", letterSpacing: "0.12em" }}>Part 1 - Step 3 of 3</p>
              <h1 className="text-3xl font-bold mb-3" style={{ color: "#1A1A1A" }}>Your photos</h1>
              <p className="text-base leading-relaxed" style={{ color: "#5A5A5A" }}>Photos build buyer trust faster than anything else on your storefront. Start with 1 to 3 photos of your work: a finished instrument, a build in progress, or your bench. Phone photos are fine.</p>
              <p className="text-base leading-relaxed mt-3" style={{ color: "#5A5A5A" }}>For more detail, see our <Link to="/BuilderQuickStartGuide" target="_blank" rel="noopener noreferrer" className="underline" style={{ color: "#1B2B4B" }}>Quick Start guide</Link>.</p>
            </>}
            {screen === "build" && <>
              <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: "#AAAA9A", letterSpacing: "0.12em" }}>Part 2</p>
              <h1 className="text-3xl font-bold mb-3" style={{ color: "#1A1A1A" }}>Add your first build</h1>
              <p className="text-base leading-relaxed" style={{ color: "#5A5A5A" }}>A storefront with at least one build gets far more attention from buyers than an empty one. This is the most important step in getting discovered.</p>
            </>}
          </div>

          {/* ── STEP CONTENT ── */}

          {/* PART 1 - STEP 1: The basics */}
          {screen === "basics" && (
            <div className="space-y-6">
              {/* Identity anchor - the name is the foundation */}
              <div className="border p-5" style={{ borderColor: "#D8D4CC", backgroundColor: "#FFFFFF" }}>
                <label className="block text-xs font-bold uppercase tracking-widest mb-1" style={{ color: "#2F3E55" }}>Shop or Brand Name *</label>
                <p className="text-xs mb-3" style={{ color: "#9A9A9A" }}>The name buyers will see on your storefront, in search results, and on every order. You can update this anytime.</p>
                <input
                  type="text"
                  value={form.business_name || ""}
                  onChange={e => updateForm("business_name", e.target.value)}
                  placeholder='e.g. "Hartman Guitars" or "Morrow Stringed Instruments"'
                  className="w-full border-0 border-b px-0 py-2 text-lg font-semibold focus:outline-none bg-transparent"
                  style={{ borderColor: "#E3E0D8", color: "#1A1A1A" }}
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="First Name">
                  <input value={form.first_name || ""} onChange={e => updateForm("first_name", e.target.value)} placeholder="First name" className="w-full border px-3 py-2.5 text-sm focus:outline-none" style={{ borderColor: "#DEDBD6", backgroundColor: "#FFFFFF" }} />
                </Field>
                <Field label="Last Name">
                  <input value={form.last_name || ""} onChange={e => updateForm("last_name", e.target.value)} placeholder="Last name" className="w-full border px-3 py-2.5 text-sm focus:outline-none" style={{ borderColor: "#DEDBD6", backgroundColor: "#FFFFFF" }} />
                </Field>
              </div>

              {/* Location - city / state / country only */}
              <div>
                <p className="text-xs font-semibold mb-1" style={{ color: "#5A5A5A" }}>Location *</p>
                <p className="text-xs mb-3" style={{ color: "#9A9A9A" }}>Shown on your storefront as your city and state or country. We'll ask for your full shipping address later.</p>
                <LocationFieldsCompact form={form} setForm={setForm} />
              </div>

              {/* Instrument categories (moved from the old business step) */}
              <SectionCard>
                <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: "#2F3E55" }}>Instrument categories</p>
                <p className="text-xs mb-4" style={{ color: "#9A9A9A" }}>Used to match your storefront with buyers searching by instrument type. Select all that apply.</p>
                <div className="flex flex-wrap gap-2">
                  {INSTRUMENT_TYPES.map(type => {
                    const current = form.instrument_types_built || [];
                    const entry = current.find(i => i.type === type);
                    const checked = !!entry;
                    return (
                      <div key={type} className="flex flex-col">
                        <button
                          type="button"
                          onClick={() => {
                            let updated = [...current];
                            if (checked) updated = updated.filter(i => i.type !== type);
                            else updated.push({ type });
                            setForm(f => ({ ...f, instrument_types_built: updated }));
                          }}
                          className="px-4 py-2 text-xs font-semibold border transition-all"
                          style={{
                            borderColor: checked ? NAVY : "#DEDBD6",
                            backgroundColor: checked ? NAVY : "#FAFAF8",
                            color: checked ? "#FFFFFF" : "#4A4A4A",
                          }}
                        >
                          {checked && <Check className="w-3 h-3 inline mr-1" />}
                          {type}
                        </button>
                        {checked && type === "Other" && (
                          <input
                            className="mt-1.5 border px-3 py-1.5 text-sm focus:outline-none"
                            style={{ borderColor: "#DEDBD6", backgroundColor: "#FFFFFF" }}
                            placeholder="Describe your instrument type..."
                            value={entry.other_description || ""}
                            onChange={e => {
                              const updated = (form.instrument_types_built || []).map(i => i.type === "Other" ? { ...i, other_description: e.target.value } : i);
                              setForm(f => ({ ...f, instrument_types_built: updated }));
                            }}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              </SectionCard>

              {/* How you sell (moved from the old business step) */}
              <SectionCard>
                <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: "#2F3E55" }}>How you sell</p>
                <p className="text-xs mb-5" style={{ color: "#9A9A9A" }}>Stock builds are finished instruments with a set price. Custom builds are built to order after a buyer requests a quote. Choose both if you do both. This decides what you'll set up in Part 2.</p>
                <div className="space-y-4">
                  <label
                    className="flex items-start gap-4 cursor-pointer p-4 border transition-all"
                    style={{
                      borderColor: form.offers_stock_builds ? NAVY : "#E3E0D8",
                      backgroundColor: form.offers_stock_builds ? "#F2F5FA" : "#FAFAF8",
                    }}
                  >
                    <input type="checkbox" checked={form.offers_stock_builds || false} onChange={e => setForm(f => ({ ...f, offers_stock_builds: e.target.checked }))} className="h-4 w-4 mt-0.5 flex-shrink-0" style={{ accentColor: NAVY }} />
                    <div>
                      <p className="text-sm font-semibold" style={{ color: "#1A1A1A" }}>Stock Builds</p>
                      <p className="text-xs mt-0.5" style={{ color: "#7A7A7A" }}>Finished instruments listed with specs and a set price - buyers purchase directly and you ship when ready.</p>
                    </div>
                  </label>
                  <label
                    className="flex items-start gap-4 cursor-pointer p-4 border transition-all"
                    style={{
                      borderColor: form.offers_custom_builds ? NAVY : "#E3E0D8",
                      backgroundColor: form.offers_custom_builds ? "#F2F5FA" : "#FAFAF8",
                    }}
                  >
                    <input type="checkbox" checked={form.offers_custom_builds || false} onChange={e => setForm(f => ({ ...f, offers_custom_builds: e.target.checked }))} className="h-4 w-4 mt-0.5 flex-shrink-0" style={{ accentColor: NAVY }} />
                    <div className="flex-1">
                      <p className="text-sm font-semibold" style={{ color: "#1A1A1A" }}>Custom Builds</p>
                      <p className="text-xs mt-0.5" style={{ color: "#7A7A7A" }}>Buyers submit a quote request with their specs - you build to order. Well suited to builders who work closely with clients from the start.</p>
                    </div>
                  </label>
                </div>
              </SectionCard>

              {/* Legal acceptance */}
              <div className="border p-5" style={{ borderColor: "#D8D4CC", backgroundColor: "#FFFFFF" }}>
                <p className="text-sm font-bold mb-1" style={{ color: "#1A1A1A" }}>Before you continue</p>
                <p className="text-xs mb-4 leading-relaxed" style={{ color: "#7A7A7A" }}>Please review and accept the Privacy Policy to create your builder profile.</p>
                <LegalAcceptanceBlock
                  checkboxes={[
                    {
                      id: "privacy_policy",
                      label: <>I agree to the <LegalLink href={LEGAL_URLS.privacy_policy}>Privacy Policy</LegalLink>.</>,
                    },
                  ]}
                  checked={legalChecked}
                  onChange={(id, val) => setLegalChecked(prev => ({ ...prev, [id]: val }))}
                />
              </div>
            </div>
          )}

          {/* PART 1 - STEP 2: Your story */}
          {screen === "story" && (
            <div className="space-y-6">
              {/* Writing prompts */}
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: "#8A8A8A" }}>Need a starting point?</p>
                <p className="text-xs mb-3" style={{ color: "#BBBBBB" }}>Not sure what to write? Tap any box below for questions to get you started. Pick one or two. You don't need to answer them all.</p>
                <div className="grid sm:grid-cols-2 gap-2">
                  {STORY_PROMPTS.map((p, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setActivePrompt(activePrompt === i ? null : i)}
                      className="text-left px-4 py-3.5 border transition-all"
                      style={{
                        borderColor: activePrompt === i ? NAVY : "#E3E0D8",
                        backgroundColor: activePrompt === i ? "#F0F4FA" : "#FFFFFF",
                        boxShadow: activePrompt === i ? `inset 3px 0 0 ${NAVY}` : "none",
                      }}
                    >
                      <p className="text-xs font-bold mb-0.5" style={{ color: activePrompt === i ? NAVY : "#3A3A3A" }}>{p.label}</p>
                      {activePrompt === i
                        ? (
                          <ul className="mt-1.5 space-y-1">
                            {p.questions.map((q) => (
                              <li key={q} className="text-xs leading-relaxed flex gap-1.5" style={{ color: "#4A5A6A" }}>
                                <span style={{ color: "#9A9A9A" }}>·</span>
                                <span>{q}</span>
                              </li>
                            ))}
                          </ul>
                        )
                        : <p className="text-xs" style={{ color: "#C0BDB8" }}>Expand →</p>
                      }
                    </button>
                  ))}
                </div>
              </div>

              {/* Story textarea - primary focal area */}
              <div className="border" style={{ borderColor: "#D8D4CC", backgroundColor: "#FFFFFF" }}>
                <div className="px-5 pt-5 pb-3">
                  <label className="block text-sm font-bold mb-0.5" style={{ color: "#1A1A1A" }}>
                    {shopName ? `The ${shopName} story` : "Your brand story"}
                  </label>
                  <p className="text-xs" style={{ color: "#9A9A9A" }}>In your own voice - honest, specific, and 3 to 6 sentences is plenty.</p>
                </div>
                <div className="px-5 pb-2">
                  <textarea
                    rows={13}
                    value={form.brand_story || ""}
                    onChange={e => setForm(f => ({ ...f, brand_story: e.target.value }))}
                    placeholder={`e.g. "I started building guitars in my garage in 2012 after years of repairing them for friends. Today I build about ten instruments a year, mostly offset electrics and semi-hollow basses, using reclaimed and locally sourced tonewoods. Every build is set up and played by me before it ships."`}
                    className="w-full border-0 px-0 py-0 text-sm focus:outline-none resize-none leading-relaxed"
                    style={{ backgroundColor: "transparent", color: "#1A1A1A" }}
                  />
                </div>
                <div className="flex items-center justify-between px-5 py-3" style={{ borderTop: "1px solid #F0EDE8" }}>
                  <p className="text-xs" style={{ color: "#CCCCCC" }}>{form.brand_story?.length || 0} characters</p>
                  {(form.brand_story?.length || 0) > 80 && (
                    <p className="text-xs font-semibold" style={{ color: "#90B89A" }}>Strong start ✓</p>
                  )}
                </div>
              </div>

              <Field label="Tagline (optional)" hint="A short line that captures your shop's identity - appears beneath your name on your storefront.">
                <Input field="tag_line" value={form.tag_line} onChange={updateForm} placeholder='e.g. "Handbuilt electric guitars from the Pacific Northwest"' />
              </Field>

              <Field label="Short intro (optional)" hint="One or two sentences that sum up your shop. Your builder card on the Meet Our Builders page shows this when you don't add a tagline. Think of it as the short version of your story above.">
                <textarea
                  rows={2}
                  value={form.bio || ""}
                  onChange={e => setForm(f => ({ ...f, bio: e.target.value }))}
                  placeholder="e.g. Builder of hand-carved electric guitars from Portland, OR. 15 years, ~120 instruments."
                  className="w-full border px-3 py-2.5 text-sm focus:outline-none resize-none"
                  style={{ borderColor: "#DEDBD6", backgroundColor: "#FFFFFF" }}
                />
                {form.brand_story?.trim() && (
                  <button
                    type="button"
                    onClick={() => updateForm("bio", firstSentence(form.brand_story))}
                    className="mt-2 text-xs font-medium underline"
                    style={{ color: "#1B2B4B" }}
                  >
                    Use the first sentence of my story
                  </button>
                )}
              </Field>
            </div>
          )}

          {/* PART 1 - STEP 3: Your photos */}
          {screen === "photos" && (
            <div className="space-y-8">

              {/* One dropzone for 1-3 photos */}
              <div className="border p-5" style={{ borderColor: "#D8D4CC", backgroundColor: "#FFFFFF" }}>
                <p className="text-sm font-bold mb-1" style={{ color: "#1A1A1A" }}>Add 1-3 photos</p>
                <p className="text-xs leading-relaxed mb-4" style={{ color: "#7A7A7A" }}>A finished instrument, a build in progress, or your bench. You can add more anytime from your dashboard.</p>
                <PhotoPoolUploader
                  photos={form.media_urls || []}
                  onAdd={addPhoto}
                  onRemove={removePhoto}
                  max={3}
                />
              </div>

              <div>
                <p className="text-sm font-bold mb-4" style={{ color: "#1A1A1A" }}>We'll use your photos in two places:</p>

                {/* Builder card */}
                <div className="border p-5 mb-5" style={{ borderColor: "#D8D4CC", backgroundColor: "#FFFFFF" }}>
                  <div className="grid lg:grid-cols-2 gap-6 items-start">
                    <div>
                      <PhotoCropPicker
                        label="Card photo"
                        sources={form.media_urls || []}
                        sourceData={photoData}
                        value={form.card_photo_url}
                        onChange={url => setForm(f => ({ ...f, card_photo_url: url }))}
                        aspectRatio={CARD_ASPECT}
                        exportWidth={CARD_EXPORT_WIDTH}
                        exportHeight={CARD_EXPORT_HEIGHT}
                        emptyHint="Add a photo above, then crop it to your card shape."
                      />
                    </div>
                    <div>
                      <p className="text-sm font-bold mb-1" style={{ color: "#1A1A1A" }}>This is your builder card</p>
                      <p className="text-xs leading-relaxed mb-3" style={{ color: "#7A7A7A" }}>It's how you'll appear on our Meet Our Builders page, where buyers browse and choose which builders to explore.</p>
                      <div className="max-w-xs">
                        <BuilderCardPreview builder={form} />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Storefront banner */}
                <div className="border p-5" style={{ borderColor: "#D8D4CC", backgroundColor: "#FFFFFF" }}>
                  <div className="grid lg:grid-cols-2 gap-6 items-start">
                    <div>
                      <p className="text-sm font-semibold mb-1" style={{ color: "#1A1A1A" }}>Your storefront banner</p>
                      <p className="text-xs leading-relaxed mb-3" style={{ color: "#7A7A7A" }}>The wide image across the top of your storefront.</p>
                      <PhotoCropPicker
                        label="Banner photo"
                        sources={form.media_urls || []}
                        sourceData={photoData}
                        value={form.banner_image_url}
                        onChange={url => setForm(f => ({ ...f, banner_image_url: url, storefront_layout: url ? "showcase" : "classic" }))}
                        aspectRatio={BANNER_CROP_ASPECT}
                        exportWidth={BANNER_EXPORT_WIDTH}
                        exportHeight={BANNER_EXPORT_HEIGHT}
                        emptyHint="Add a photo above, then crop it to a wide banner."
                      />
                      <p className="text-xs mt-4 leading-relaxed" style={{ color: "#7A7A7A" }}>Don't have the right photo yet? Skip it. Your storefront will use your color theme, and you can add or change photos anytime from your dashboard.</p>
                    </div>
                  </div>

                  <div className="mt-6 flex items-start gap-4">
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: "#9A9A9A" }}>Live preview</p>
                      <StorefrontHeaderPreview builder={form} showStory={false} />
                    </div>
                    <div className="flex-shrink-0" style={{ width: "96px" }}>
                      <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: "#9A9A9A" }}>On phones</p>
                      <StorefrontHeaderPreview builder={form} mobile />
                    </div>
                  </div>
                </div>
              </div>

              {/* Color theme */}
              <div className="border p-5" style={{ borderColor: "#D8D4CC", backgroundColor: "#FFFFFF" }}>
                <p className="text-sm font-bold mb-1" style={{ color: "#1A1A1A" }}>Pick a color theme</p>
                <p className="text-xs leading-relaxed mb-4" style={{ color: "#7A7A7A" }}>Used for your banner and builder card whenever you haven't added a photo.</p>
                <StorefrontStylePickers form={form} setForm={setForm} showLayout={false} showSchemeLabel={false} />
              </div>
            </div>
          )}

          {/* PART 2 - ADD YOUR FIRST BUILD */}
          {screen === "build" && (
            <div className="space-y-8">
              {buildBoth && (
                <div className="px-5 py-4 border-l-2" style={{ borderColor: NAVY, backgroundColor: "#F2F5FA" }}>
                  <p className="text-sm leading-relaxed" style={{ color: "#4A5A6A" }}>You offer both stock and custom builds. Set up at least one now. You can add the other anytime.</p>
                </div>
              )}

              {form.offers_custom_builds && (
                <div className="border p-5" style={{ borderColor: "#D8D4CC", backgroundColor: "#FFFFFF" }}>
                  <p className="text-sm font-bold mb-1" style={{ color: "#1A1A1A" }}>Describe your custom builds</p>
                  <p className="text-xs leading-relaxed mb-4" style={{ color: "#7A7A7A" }}>Tell buyers what you build to order: instrument types, a starting price, typical lead time, and how the process works. If you have photos of past custom work, add them here. Buyers want to see what you've built before they request a quote.</p>

                  <Field label="Your custom build offering" hint="What you build to order, the options you offer, and how the process works.">
                    <textarea
                      rows={6}
                      value={form.custom_build_description || ""}
                      onChange={e => updateForm("custom_build_description", e.target.value)}
                      placeholder="e.g. I build custom electric guitars and basses to order. Lead times are typically 4-8 months. Starting prices vary by spec. Reach out to start a conversation."
                      className="w-full border px-3 py-2.5 text-sm focus:outline-none resize-none"
                      style={{ borderColor: "#DEDBD6", backgroundColor: "#FFFFFF" }}
                    />
                  </Field>

                  <div className="mt-5 sm:max-w-xs">
                    <Field label="Typical lead time" hint="Shown on your storefront alongside your custom build offering.">
                      <Input field="typical_build_time" value={form.typical_build_time} onChange={updateForm} placeholder="e.g. 4-8 months" />
                    </Field>
                  </div>

                  <div className="mt-6">
                    <CustomBuildExamples form={form} setForm={setForm} />
                  </div>
                </div>
              )}

              {form.offers_stock_builds && !form.offers_custom_builds && (
                <div className="border p-5" style={{ borderColor: "#D8D4CC", backgroundColor: "#FFFFFF" }}>
                  <p className="text-sm font-bold mb-1" style={{ color: "#1A1A1A" }}>List an instrument you have available</p>
                  <p className="text-xs leading-relaxed mb-5" style={{ color: "#7A7A7A" }}>Add one instrument that's ready to sell. Include photos, specs, and a price. You can add more anytime from your dashboard. Your listing won't be public until your storefront is approved.</p>
                  <ProductListingForm
                    form={listingForm}
                    setForm={setListingForm}
                    uploadingImage={uploadingListingImage}
                    onUploadImage={handleUploadListingImage}
                    onRemoveImage={removeListingImage}
                  />
                </div>
              )}

              <div>
                <button
                  type="button"
                  onClick={handleSaveBuild}
                  disabled={!canSaveBuild}
                  className="flex items-center gap-2 text-sm font-semibold px-7 py-3 text-white transition-all"
                  style={{ backgroundColor: canSaveBuild ? NAVY : "#AAAAAA", letterSpacing: "0.01em" }}
                >
                  {savingBuild ? "Saving..." : <>{saveBuildLabel} <ArrowRight className="w-4 h-4" /></>}
                </button>
                <button
                  type="button"
                  onClick={() => setScreen(form.offers_custom_builds ? "options" : "ready")}
                  className="block mt-4 text-sm font-medium underline"
                  style={{ color: "#7A7A7A" }}
                >
                  Skip for now. I'll add a build later.
                </button>
              </div>
            </div>
          )}

          {/* PART 2 - BUILD OPTIONS (custom builds) */}
          {screen === "options" && (
            <div>
              <h1 className="text-3xl font-bold mb-3" style={{ color: "#1A1A1A" }}>Choose the options you offer</h1>
              <p className="text-base leading-relaxed mb-8" style={{ color: "#5A5A5A" }}>
                Pick the options you actually build with: woods, hardware, pickups, finishes, and so on. When buyers request a quote, they'll only see what you've selected here, so they can't ask for something you don't offer. It's a longer list, so you can save now and finish anytime from your dashboard.
              </p>
              <div className="border p-5" style={{ borderColor: "#D8D4CC", backgroundColor: "#FFFFFF" }}>
                {profile && (
                  <CustomBuildOptionsPanel
                    profile={profile}
                    onSaved={afterBuildOptions}
                    onSkip={afterBuildOptions}
                    hideIntro
                    presetCategories={(form.instrument_types_built || [])
                      .map(i => i.type)
                      .filter(t => INSTRUMENT_CATEGORIES.includes(t))}
                  />
                )}
              </div>
            </div>
          )}

          {/* PART 2 - STOCK LISTING (builders who offer both) */}
          {screen === "listing" && (
            <div>
              <h1 className="text-3xl font-bold mb-3" style={{ color: "#1A1A1A" }}>List an instrument you have available</h1>
              <p className="text-base leading-relaxed mb-4" style={{ color: "#5A5A5A" }}>
                Add one instrument that's ready to sell. Include photos, specs, and a price. You can add more anytime from your dashboard. Your listing won't be public until your storefront is approved.
              </p>
              {form.offers_custom_builds && (
                <p className="text-sm leading-relaxed mb-8" style={{ color: "#4A5A6A" }}>
                  You've set up your custom builds, so this is optional. Add a stock listing now or anytime from your dashboard.
                </p>
              )}
              <div className="border p-5" style={{ borderColor: "#D8D4CC", backgroundColor: "#FFFFFF" }}>
                <ProductListingForm
                  form={listingForm}
                  setForm={setListingForm}
                  uploadingImage={uploadingListingImage}
                  onUploadImage={handleUploadListingImage}
                  onRemoveImage={removeListingImage}
                />
              </div>
              <div className="mt-8">
                <button
                  type="button"
                  onClick={handleSaveListing}
                  disabled={!canSaveListing}
                  className="flex items-center gap-2 text-sm font-semibold px-7 py-3 text-white transition-all"
                  style={{ backgroundColor: canSaveListing ? NAVY : "#AAAAAA", letterSpacing: "0.01em" }}
                >
                  {savingListing ? "Saving..." : <>Save and continue <ArrowRight className="w-4 h-4" /></>}
                </button>
                <button
                  type="button"
                  onClick={() => setScreen("ready")}
                  className="block mt-4 text-sm font-medium underline"
                  style={{ color: "#7A7A7A" }}
                >
                  Skip for now. I'll add a listing later.
                </button>
              </div>
            </div>
          )}

          {/* ── NAV BUTTONS ── */}
          {!["build", "options", "listing"].includes(screen) && (<>
          <div className="flex items-center justify-between mt-12 pt-6" style={{ borderTop: "1px solid #E8E4DC" }}>
            {screenIdx > 0 ? (
              <button
                type="button"
                onClick={handleBack}
                disabled={saving}
                className="flex items-center gap-2 text-sm font-medium px-6 py-3 transition-all"
                style={{ color: "#7A7A7A", border: "1px solid #E0DDD8", backgroundColor: "transparent", letterSpacing: "0.01em" }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = "#C0BBB3"; e.currentTarget.style.color = "#4A4A4A"; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = "#E0DDD8"; e.currentTarget.style.color = "#7A7A7A"; }}
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back
              </button>
            ) : <div />}

            <div className="flex items-center gap-3">
              {profile && (
                <button
                  type="button"
                  onClick={handleSaveAndExit}
                  disabled={saving}
                  className="flex items-center gap-2 text-sm font-medium px-6 py-3 transition-all"
                  style={{ color: "#7A7A7A", border: "1px solid #E0DDD8", backgroundColor: "transparent", letterSpacing: "0.01em" }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = "#C0BBB3"; e.currentTarget.style.color = "#4A4A4A"; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = "#E0DDD8"; e.currentTarget.style.color = "#7A7A7A"; }}
                >
                  Save & Exit
                </button>
              )}
              <button
                type="button"
                onClick={handleNext}
                disabled={nextDisabled}
                className="flex items-center gap-2 text-sm font-semibold px-7 py-3 text-white transition-all"
                style={{ backgroundColor: nextDisabled ? "#AAAAAA" : NAVY, letterSpacing: "0.01em" }}
              >
                {saving ? "Saving..." : nextLabel} <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <p className="text-center text-xs mt-4" style={{ color: "#C8C4BC" }}>
            Progress is saved automatically when you continue.
          </p>
          </>)}
          </>)}
        </div>
      </div>
    </div>
  );
}