import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { ALLOWED_COUNTRIES, countryCodeFromLabel } from "@/lib/countries";
import ShippingAddressFields from "@/components/checkout/ShippingAddressFields";
import { MapPin, Pencil, Lock, AlertCircle } from "lucide-react";

const NAVY = "#1B2B4B";

const EMPTY = { name: "", address: "", line2: "", city: "", state: "", zip: "", country: "US" };

function toForm(address) {
  if (!address) return EMPTY;
  return {
    name: address.name || "",
    address: address.line1 || "",
    line2: address.line2 || "",
    city: address.city || "",
    state: address.state || "",
    zip: address.postal_code || "",
    country: (address.country || "US").toUpperCase(),
  };
}

function AddressLines({ address }) {
  return (
    <div className="text-sm text-stone-700 leading-relaxed">
      {address.name && <p className="font-medium">{address.name}</p>}
      <p>{address.line1}{address.line2 ? `, ${address.line2}` : ""}</p>
      <p>{[address.city, address.state].filter(Boolean).join(", ")} {address.postal_code}</p>
      <p>{address.country}</p>
    </div>
  );
}

/**
 * The buyer's shipping address on a custom build order.
 * mode="deposit": entered before the deposit is paid.
 * mode="final": confirmed or edited before the final balance is paid.
 */
export default function CustomOrderShippingAddress({ order, user, mode = "deposit", onSaved }) {
  const saved = order.shipping_address?.line1 ? order.shipping_address : null;
  const locked = !!order.final_payment_paid;
  const [form, setForm] = useState(() => toForm(saved));
  const [editing, setEditing] = useState(!saved);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [shipsInternationally, setShipsInternationally] = useState(true);

  // Which destinations this builder ships to (US only unless they opted in).
  useEffect(() => {
    if (!order?.builder_id) return;
    let active = true;
    base44.functions.invoke("getBuilderShippingPolicy", { builder_id: order.builder_id })
      .then(res => { if (active) setShipsInternationally(res.data?.ships_internationally !== false); })
      .catch(() => {});
    return () => { active = false; };
  }, [order?.builder_id]);

  // Pre-fill from the buyer's saved address when the order has none yet.
  useEffect(() => {
    if (saved || !user?.id) return;
    let active = true;
    (async () => {
      try {
        const profiles = await base44.entities.UserProfile.filter({ user_id: user.id });
        const p = profiles[0];
        if (!active || !p) return;
        setForm({
          name: [p.first_name, p.last_name].filter(Boolean).join(" ") || user.full_name || "",
          address: p.shipping_address_1 || "",
          line2: p.shipping_address_2 || "",
          city: p.shipping_city || "",
          state: p.shipping_state || "",
          zip: p.shipping_postal_code || "",
          country: countryCodeFromLabel(p.shipping_country || "") || "US",
        });
      } catch { /* the buyer can still type the address in */ }
    })();
    return () => { active = false; };
  }, [saved, user?.id]);

  const usOnly = !shipsInternationally;
  const countries = usOnly ? ALLOWED_COUNTRIES.filter(c => c.code === "US") : ALLOWED_COUNTRIES;
  const heading = mode === "final" ? "Is this still the right address?" : "Shipping Address";

  async function handleSave() {
    setError("");
    if (!form.address.trim() || !form.city.trim() || !form.zip.trim() || !form.country) {
      setError("Enter your street address, city, postal code, and country.");
      return;
    }
    setSaving(true);
    try {
      const res = await base44.functions.invoke("saveCustomOrderShippingAddress", {
        orderId: order.id,
        address: {
          name: form.name,
          line1: form.address,
          line2: form.line2,
          city: form.city,
          state: form.state,
          postal_code: form.zip,
          country: form.country,
        },
      });
      if (res.data?.success) {
        setForm(toForm(res.data.shipping_address));
        setEditing(false);
        onSaved?.(res.data.shipping_address);
      } else {
        setError(res.data?.error || "We couldn't save your shipping address. Please try again.");
      }
    } catch (err) {
      setError(err?.response?.data?.error || err?.data?.error || "We couldn't save your shipping address. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="border border-stone-200 rounded-xl overflow-hidden">
      <div className="px-4 py-3 bg-stone-50 border-b border-stone-200 flex items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-stone-500 flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5" /> {heading}
        </p>
        {saved && !editing && !locked && (
          <button
            type="button"
            onClick={() => { setEditing(true); setError(""); }}
            className="text-xs font-semibold flex items-center gap-1"
            style={{ color: NAVY }}
          >
            <Pencil className="w-3 h-3" /> Edit
          </button>
        )}
      </div>

      <div className="p-4 space-y-3">
        {locked ? (
          <>
            <AddressLines address={saved} />
            <p className="text-xs text-stone-500 flex items-start gap-1.5">
              <Lock className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
              Your shipping address is locked after final payment. Message the builder to change it.
            </p>
          </>
        ) : editing ? (
          <>
            {usOnly && (
              <p className="text-xs text-stone-500">This builder ships within the US only.</p>
            )}
            {!saved && (
              <p className="text-xs text-stone-500">Where should the builder ship your instrument?</p>
            )}
            <ShippingAddressFields
              value={form}
              onChange={setForm}
              countries={countries}
              withLine2
            />
            {error && (
              <div className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                <AlertCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="px-4 py-2 text-xs font-semibold text-white rounded-lg transition-colors disabled:opacity-50"
                style={{ backgroundColor: NAVY }}
              >
                {saving ? "Saving..." : "Save Address"}
              </button>
              {saved && (
                <button
                  type="button"
                  onClick={() => { setEditing(false); setError(""); setForm(toForm(saved)); }}
                  className="px-4 py-2 text-xs font-semibold rounded-lg border transition-colors"
                  style={{ borderColor: "#D6D3D1", color: "#57534E" }}
                >
                  Cancel
                </button>
              )}
            </div>
          </>
        ) : (
          <AddressLines address={saved} />
        )}
      </div>
    </div>
  );
}