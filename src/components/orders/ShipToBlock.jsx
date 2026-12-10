import { MapPin } from "lucide-react";
import { countryLabelFromCode } from "@/lib/countries";

/** The buyer's shipping address on a builder's order, or a notice when there isn't one. */
export default function ShipToBlock({ order }) {
  const a = order.shipping_address;

  return (
    <div className="border border-stone-200 rounded-xl p-4">
      <p className="text-xs font-semibold uppercase tracking-wider text-stone-400 flex items-center gap-1.5 mb-2">
        <MapPin className="w-3.5 h-3.5" /> Ship To
      </p>
      {a?.line1 ? (
        <div className="text-sm text-stone-700 leading-relaxed">
          {a.name && <p className="font-medium">{a.name}</p>}
          <p>{a.line1}{a.line2 ? `, ${a.line2}` : ""}</p>
          <p>{[a.city, a.state].filter(Boolean).join(", ")} {a.postal_code}</p>
          <p>{countryLabelFromCode(a.country)}</p>
        </div>
      ) : (
        <p className="text-sm text-stone-500">
          {order.order_type === "custom"
            ? "No shipping address on file. Ask the buyer in Messages."
            : "No shipping address on file."}
        </p>
      )}
    </div>
  );
}