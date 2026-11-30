import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Lock, Save } from "lucide-react";
import BuilderSpecificationsEditor from "@/components/dashboard/BuilderSpecificationsEditor";
import { loadSpecListing, saveBuildOptions } from "@/lib/customBuildSpecs";

const NAVY = "#1B2B4B";

/**
 * The builder's custom build options form.
 * Used on Dashboard → Custom Builds → My Specifications and in Onboarding Part 2.
 * Locks itself when the builder doesn't offer custom builds, and can turn them on in one step.
 */
export default function CustomBuildOptionsPanel({
  profile,
  onSaved,
  onSkip,
  onProfileUpdated,
  hideIntro = false,
  presetCategories = [],
}) {
  const [enabled, setEnabled] = useState(profile?.offers_custom_builds === true);
  const [specOptions, setSpecOptions] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [unlocking, setUnlocking] = useState(false);

  useEffect(() => {
    setEnabled(profile?.offers_custom_builds === true);
  }, [profile?.offers_custom_builds]);

  useEffect(() => {
    let active = true;
    if (!profile?.id) {
      setLoading(false);
      return;
    }
    loadSpecListing(base44, profile.id)
      .then((listing) => {
        if (!active) return;
        const loaded = listing?.available_spec_options || {};
        // Pre-select the instrument categories the builder already chose in Part 1.
        const hasCategories = (loaded.instrumentCategory?.options || []).length > 0;
        if (!hasCategories && presetCategories.length > 0) {
          setSpecOptions({
            ...loaded,
            instrumentCategory: { options: presetCategories, notes: loaded.instrumentCategory?.notes || "" },
          });
        } else {
          setSpecOptions(loaded);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [profile?.id]);

  async function handleTurnOn() {
    setUnlocking(true);
    try {
      const updated = await base44.entities.UserProfile.update(profile.id, { offers_custom_builds: true });
      setEnabled(true);
      onProfileUpdated?.(updated);
    } finally {
      setUnlocking(false);
    }
  }

  async function handleSave() {
    setSaving(true);
    try {
      await saveBuildOptions(base44, profile, specOptions);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
      onSaved?.();
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="py-10 flex justify-center">
        <div
          className="w-6 h-6 rounded-full animate-spin"
          style={{ border: "2px solid #E3E0D8", borderTopColor: NAVY }}
        />
      </div>
    );
  }

  if (!enabled) {
    return (
      <div className="border p-6" style={{ borderColor: "#E3E0D8", backgroundColor: "#FAFAF8" }}>
        <div className="flex items-start gap-3">
          <Lock className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: "#9A9A9A" }} />
          <div>
            <p className="text-sm leading-relaxed" style={{ color: "#5A5A5A" }}>
              Custom build options are available when you offer custom builds. Turning this on lets buyers request
              quotes from you.
            </p>
            <button
              type="button"
              onClick={handleTurnOn}
              disabled={unlocking}
              className="mt-4 inline-flex items-center gap-2 text-sm font-semibold px-6 py-2.5 text-white transition-colors disabled:opacity-60"
              style={{ backgroundColor: NAVY }}
            >
              {unlocking ? "Turning on..." : "Turn on custom builds"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <BuilderSpecificationsEditor specOptions={specOptions} onChange={setSpecOptions} hideIntro={hideIntro} />

      <button
        type="button"
        onClick={handleSave}
        disabled={saving}
        className="mt-6 inline-flex items-center gap-2 text-sm font-semibold px-7 py-3 text-white transition-colors disabled:opacity-60"
        style={{ backgroundColor: saved ? "#4A9A6A" : NAVY, letterSpacing: "0.01em" }}
      >
        <Save className="w-4 h-4" />
        {saving ? "Saving..." : saved ? "Saved!" : "Save my build options"}
      </button>

      {onSkip && (
        <button
          type="button"
          onClick={onSkip}
          className="block mt-4 text-sm font-medium underline"
          style={{ color: "#7A7A7A" }}
        >
          Skip for now. I'll finish this later.
        </button>
      )}
    </div>
  );
}