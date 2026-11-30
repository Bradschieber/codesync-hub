import { Link } from "react-router-dom";

/**
 * A light placeholder shown only to the builder on their own storefront,
 * pointing them to the screen where they add the missing piece.
 */
export default function StorefrontReminder({ message, linkLabel, to, className = "" }) {
  return (
    <div
      className={`rounded-xl px-4 py-3 ${className}`}
      style={{ border: "1px dashed #9B1B30", backgroundColor: "#FDF6F7" }}
    >
      <p className="text-[10px] font-semibold uppercase tracking-widest mb-1" style={{ color: "#9B1B30" }}>
        Only you can see this
      </p>
      <p className="text-sm leading-relaxed" style={{ color: "#4A4A4A" }}>{message}</p>
      {to && linkLabel && (
        <Link to={to} className="inline-block mt-2 text-sm font-semibold underline" style={{ color: "#9B1B30" }}>
          {linkLabel}
        </Link>
      )}
    </div>
  );
}