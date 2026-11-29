import { MapPin } from "lucide-react";
import { getCardFallbackColor, getSchemeTextColor } from "@/lib/storefrontSchemes";

/**
 * Non-interactive mock of the storefront banner/header, used as a live preview
 * during onboarding. Falls back to the chosen color theme when no banner photo
 * is selected, and respects the Text-Forward vs Banner Showcase layout.
 */
export default function StorefrontHeaderPreview({ builder, showStory = true }) {
  const name = builder.business_name || builder.display_name || "Your shop";
  const solid = getCardFallbackColor(builder.storefront_color_scheme);
  const textColor = getSchemeTextColor(builder.storefront_color_scheme);
  const showcase = builder.storefront_layout === "showcase";
  const overlay = showcase
    ? "linear-gradient(180deg, rgba(0,0,0,0.05) 0%, rgba(0,0,0,0.65) 100%)"
    : "linear-gradient(90deg, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.35) 100%)";

  return (
    <div className="border overflow-hidden" style={{ borderColor: "#E5E8EC", backgroundColor: "#FFFFFF" }}>
      <div className="relative" style={{ minHeight: showcase ? 260 : 180, backgroundColor: solid }}>
        {builder.banner_image_url && (
          <img src={builder.banner_image_url} alt="Banner" className="absolute inset-0 w-full h-full object-cover" />
        )}
        <div className="absolute inset-0" style={{ background: overlay }} />

        <div
          className="relative z-10 px-6"
          style={{ minHeight: showcase ? 260 : 180, paddingTop: showcase ? 160 : 40, paddingBottom: 24 }}
        >
          <h2 className="text-2xl font-bold mb-1 drop-shadow" style={{ color: textColor }}>{name}</h2>
          {builder.tag_line && (
            <p className="text-sm mb-1 max-w-md" style={{ color: textColor, opacity: 0.85 }}>{builder.tag_line}</p>
          )}
          {builder.location && (
            <p className="text-xs flex items-center gap-1" style={{ color: textColor, opacity: 0.75 }}>
              <MapPin className="w-3 h-3" />
              {builder.location}
            </p>
          )}
        </div>
      </div>

      {showStory && (
        <div className="px-6 py-5">
          <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: "#9A9A9A" }}>About</p>
          <p className="text-sm leading-relaxed whitespace-pre-line" style={{ color: "#3A3A3A" }}>
            {builder.brand_story?.trim() || "Your story will appear here."}
          </p>
        </div>
      )}
    </div>
  );
}