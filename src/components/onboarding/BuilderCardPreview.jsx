import { MapPin } from "lucide-react";
import { getCardFallbackColor, getSchemeTextColor } from "@/lib/storefrontSchemes";

/**
 * Non-interactive mock of the real builder card shown on the Meet Our Builders
 * page, used as a live preview during onboarding.
 */
export default function BuilderCardPreview({ builder }) {
  const name = builder.business_name || builder.display_name || "Your shop";
  const fallbackColor = getCardFallbackColor(builder.storefront_color_scheme);
  const fallbackTextColor = getSchemeTextColor(builder.storefront_color_scheme);
  const tagline = builder.tag_line || builder.bio || null;

  return (
    <div
      className="border overflow-hidden"
      style={{ borderColor: "#E5E8EC", backgroundColor: "#FFFFFF", boxShadow: "0 1px 3px rgba(27,43,75,0.06)" }}
    >
      <div className="relative overflow-hidden" style={{ aspectRatio: "4/3" }}>
        {builder.card_photo_url ? (
          <img src={builder.card_photo_url} alt={name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center px-5" style={{ backgroundColor: fallbackColor }}>
            <span
              className="text-center"
              style={{
                fontFamily: "Georgia, 'Times New Roman', serif",
                fontSize: "1.15rem",
                lineHeight: 1.3,
                color: fallbackTextColor,
              }}
            >
              {name}
            </span>
          </div>
        )}

        {builder.logo_url && (
          <div className="absolute top-2 right-2">
            <div className="w-9 h-9 rounded-full border-2 border-white shadow-sm overflow-hidden bg-white flex items-center justify-center">
              <img src={builder.logo_url} alt="" className="w-full h-full object-contain p-1" />
            </div>
          </div>
        )}
      </div>

      <div className="p-3">
        {/* The fallback tile already shows the shop name, so it is never repeated here. */}
        {builder.card_photo_url && (
          <h3 className="font-bold text-sm leading-tight mb-0.5 truncate" style={{ color: "#1A1A1A" }}>{name}</h3>
        )}
        {builder.location && (
          <p className="text-xs flex items-center gap-0.5 mb-1" style={{ color: "#7A7A7A" }}>
            <MapPin className="w-3 h-3 flex-shrink-0" />
            <span className="truncate">{builder.location}</span>
          </p>
        )}
        {tagline && (
          <p className="text-xs leading-snug mb-1 line-clamp-2" style={{ color: "#4A5566" }}>{tagline}</p>
        )}
      </div>
    </div>
  );
}