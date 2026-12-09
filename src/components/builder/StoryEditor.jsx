import { useState } from "react";
import { STORY_PROMPTS } from "@/lib/storyPrompts";

const NAVY = "#1B2B4B";
const INPUT_STYLE = { borderColor: "#DEDBD6", backgroundColor: "#FFFFFF" };

/**
 * The builder's story, with the same prompts used in onboarding.
 * Shared by the "Your story" checklist item.
 */
export default function StoryEditor({ form, setForm }) {
  const [activePrompt, setActivePrompt] = useState(null);
  const update = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: "#8A8A8A" }}>Need a starting point?</p>
        <p className="text-xs mb-3" style={{ color: "#BBBBBB" }}>Tap any box for a few questions. Pick one or two. You do not need to answer them all.</p>
        <div className="grid sm:grid-cols-2 gap-2">
          {STORY_PROMPTS.map((prompt, i) => {
            const open = activePrompt === i;
            return (
              <button
                key={prompt.label}
                type="button"
                onClick={() => setActivePrompt(open ? null : i)}
                className="text-left px-4 py-3.5 border transition-all"
                style={{
                  borderColor: open ? NAVY : "#E3E0D8",
                  backgroundColor: open ? "#F0F4FA" : "#FFFFFF",
                  boxShadow: open ? `inset 3px 0 0 ${NAVY}` : "none",
                }}
              >
                <p className="text-xs font-bold mb-0.5" style={{ color: open ? NAVY : "#3A3A3A" }}>{prompt.label}</p>
                {open ? (
                  <ul className="mt-1.5 space-y-1">
                    {prompt.questions.map((q) => (
                      <li key={q} className="text-xs leading-relaxed flex gap-1.5" style={{ color: "#4A5A6A" }}>
                        <span style={{ color: "#9A9A9A" }}>·</span>
                        <span>{q}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs" style={{ color: "#C0BDB8" }}>Expand →</p>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label className="block text-sm font-bold mb-1" style={{ color: "#1A1A1A" }}>
          {form.business_name ? `The ${form.business_name} story` : "Your brand story"}
        </label>
        <p className="text-xs mb-2" style={{ color: "#9A9A9A" }}>In your own voice. Honest, specific, and two sentences or more.</p>
        <textarea
          rows={12}
          value={form.brand_story || ""}
          onChange={(e) => update("brand_story", e.target.value)}
          placeholder="Tell buyers who you are, why you build, and what makes your instruments yours."
          className="w-full border px-3 py-2.5 text-sm focus:outline-none resize-none leading-relaxed"
          style={INPUT_STYLE}
        />
        <p className="text-xs mt-1" style={{ color: "#B0AAA2" }}>{(form.brand_story || "").length} characters</p>
      </div>

      <div>
        <label className="block text-xs font-semibold mb-1" style={{ color: "#5A5A5A" }}>Tagline (optional)</label>
        <p className="text-xs mb-2" style={{ color: "#9A9A9A" }}>A short line that appears beneath your name on your storefront.</p>
        <input
          value={form.tag_line || ""}
          onChange={(e) => update("tag_line", e.target.value)}
          placeholder='e.g. "Handbuilt electric guitars from the Pacific Northwest"'
          className="w-full border px-3 py-2.5 text-sm focus:outline-none"
          style={INPUT_STYLE}
        />
      </div>

      <div>
        <label className="block text-xs font-semibold mb-1" style={{ color: "#5A5A5A" }}>Short intro (optional)</label>
        <p className="text-xs mb-2" style={{ color: "#9A9A9A" }}>One or two sentences for your builder card and search results.</p>
        <textarea
          rows={2}
          value={form.bio || ""}
          onChange={(e) => update("bio", e.target.value)}
          placeholder="e.g. Builder of hand-carved electric guitars from Portland, OR. 15 years, ~120 instruments."
          className="w-full border px-3 py-2.5 text-sm focus:outline-none resize-none"
          style={INPUT_STYLE}
        />
      </div>
    </div>
  );
}