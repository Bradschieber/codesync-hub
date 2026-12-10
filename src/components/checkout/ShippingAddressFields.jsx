import { ALLOWED_COUNTRIES } from "@/lib/countries";

const INPUT = "border border-stone-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-stone-400";
const WIDE = `w-full ${INPUT}`;

/**
 * The one shipping address form. Used by stock checkout and by the custom-build
 * deposit and final payment steps so every buyer sees the same fields.
 */
export default function ShippingAddressFields({
  value,
  onChange,
  countries = ALLOWED_COUNTRIES,
  withLine2 = false,
}) {
  const set = (key) => (e) => onChange({ ...value, [key]: e.target.value });

  return (
    <div className="space-y-3">
      <input
        type="text"
        placeholder="Full name"
        value={value.name || ""}
        onChange={set("name")}
        className={WIDE}
      />
      <input
        type="text"
        placeholder="Street address"
        value={value.address || ""}
        onChange={set("address")}
        className={WIDE}
      />
      {withLine2 && (
        <input
          type="text"
          placeholder="Apt, suite (optional)"
          value={value.line2 || ""}
          onChange={set("line2")}
          className={WIDE}
        />
      )}
      <div className="grid grid-cols-2 gap-3">
        <input
          type="text"
          placeholder="City"
          value={value.city || ""}
          onChange={set("city")}
          className={INPUT}
        />
        <input
          type="text"
          placeholder={value.country === "US" ? "State" : value.country === "CA" ? "Province" : "County / Region (optional)"}
          value={value.state || ""}
          onChange={set("state")}
          className={INPUT}
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <input
          type="text"
          placeholder="ZIP / Postal code"
          value={value.zip || ""}
          onChange={set("zip")}
          className={INPUT}
        />
        <select
          value={value.country || "US"}
          onChange={set("country")}
          className={`${INPUT} bg-white`}
        >
          {countries.map(c => (
            <option key={c.code} value={c.code}>{c.label}</option>
          ))}
        </select>
      </div>
    </div>
  );
}