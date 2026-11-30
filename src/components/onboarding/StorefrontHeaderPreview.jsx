import { MapPin } from "lucide-react";
import { getCardFallbackColor, getSchemeTextColor } from "@/lib/storefrontSchemes";
import { BANNER_WIDTH, BANNER_HEIGHT } from "@/lib/storefrontProportions";

const pct = (px, base = BANNER_WIDTH) => `${(px / base) * 100}%`;
const cqw = (px, base = BANNER_WIDTH) => `${(px / base) * 100}cqw`;

/**
 * Non-interactive mock of the storefront banner, used as a live preview during
 * onboarding. It keeps the real desktop banner proportions (per layout) so the
 * preview matches exactly what the builder cropped. `mobile` renders the
 * narrower phone version, where the photo stays centered on the focal point.
 */
export default function StorefrontHeaderPreview({ builder, showStory = true, mobile = false }) {
  const name = builder.business_name || builder.display_name || "Your shop";
  const solid = getCardFallbackColor(builder.storefront_color_scheme);
  const textColor = getSchemeTextColor(builder.storefront_color_scheme);
  const layout = builder.storefront_layout === "showcase" ? "showcase" : "classic";
  const showcase = layout === "showcase";

  const overlay = showcase
    ? "linear-gradient(180deg, rgba(0,0,0,0.05) 0%, rgba(0,0,0,0.65) 100%)"
    : "linear-gradient(90deg, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.35) 100%)";

  if (mobile) {
    return (
      <div
        className="relative overflow-hidden"
        style={{ aspectRatio: "1 / 1", backgroundColor: solid, containerType: "inline-size" }}
      >
        {builder.banner_image_url && (
          <img
            src={builder.banner_image_url}
            alt="Banner"
            className="absolute inset-0 w-full h-full object-cover"
            style={{ objectPosition: "center" }}
          />
        )}
        {builder.banner_image_url && <div className="absolute inset-0" style={{ background: overlay }} />}
        <div className="absolute inset-x-0 bottom-0" style={{ padding: cqw(16, 375) }}>
          <p className="font-bold" style={{ color: textColor, fontSize: cqw(24, 375), lineHeight: 1.15 }}>{name}</p>
          {builder.tag_line && (
            <p style={{ color: textColor, opacity: 0.85, fontSize: cqw(13, 375), marginTop: cqw(4, 375) }}>{builder.tag_line}</p>
          )}
          {builder.location && (
            <p style={{ color: textColor, opacity: 0.75, fontSize: cqw(12, 375), marginTop: cqw(3, 375) }}>{builder.location}</p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="border overflow-hidden" style={{ borderColor: "#E5E8EC", backgroundColor: "#FFFFFF" }}>
      <div
        className="relative overflow-hidden"
        style={{
          aspectRatio: `${BANNER_WIDTH} / ${BANNER_HEIGHT[layout]}`,
          backgroundColor: solid,
          containerType: "inline-size",
        }}
      >
        {builder.banner_image_url && (
          <img src={builder.banner_image_url} alt="Banner" className="absolute inset-0 w-full h-full object-cover" />
        )}
        {builder.banner_image_url && <div className="absolute inset-0" style={{ background: overlay }} />}

        <div
          className="relative z-10"
          style={{
            paddingTop: showcase ? pct(220) : pct(48),
            paddingLeft: pct(32),
            paddingRight: pct(32),
            paddingBottom: showcase ? pct(32) : pct(52),
          }}
        >
          <h2
            className="font-bold drop-shadow"
            style={{ color: textColor, fontSize: cqw(40), lineHeight: 1.15 }}
          >
            {name}
          </h2>
          {builder.tag_line && (
            <p style={{ color: textColor, opacity: 0.85, fontSize: cqw(16), marginTop: cqw(6) }}>
              {builder.tag_line}
            </p>
          )}
          {builder.location && (
            <p
              className="flex items-center"
              style={{ color: textColor, opacity: 0.75, fontSize: cqw(14), marginTop: cqw(6), gap: cqw(4) }}
            >
              <MapPin style={{ width: cqw(14), height: cqw(14), flexShrink: 0 }} />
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