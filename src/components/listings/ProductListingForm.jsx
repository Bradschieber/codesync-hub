import { Plus } from "lucide-react";
import SpecificationsForm from "@/components/dashboard/SpecificationsForm";
import ProductShippingForm from "@/components/listings/ProductShippingForm";

/**
 * The Add Listing form fields, shared by the dashboard's Stock Listings page and
 * the builder onboarding Part 2 step so both stay identical.
 */
export const INITIAL_PRODUCT_FORM = {
  name: "", description: "", about_this_build: "", price: "",
  status: "available", is_available: true,
  image_urls: [], weight_oz: "", offers_local_pickup: false, local_pickup_details: "",
  specifications: {},
  shipping_option_type: "flat_rate",
  flat_shipping_amount: "",
  package_length_in: "", package_width_in: "", package_height_in: "", package_weight_lb: "",
  customs_description: "",
};

const LABEL_STYLE = { color: "#6B6B6B" };

export default function ProductListingForm({ form, setForm, uploadingImage, onUploadImage, onRemoveImage }) {
  return (
    <div>
      <div className="grid sm:grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={LABEL_STYLE}>Instrument Name *</label>
          <input
            value={form.name}
            onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            className="w-full border px-3 py-2.5 text-sm focus:outline-none"
            style={{ borderColor: "#DEDBD6" }}
            placeholder="e.g. Vintage Burst Telecaster"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={LABEL_STYLE}>Price (USD) *</label>
          <input
            type="number"
            value={form.price}
            onChange={e => setForm(f => ({ ...f, price: e.target.value }))}
            className="w-full border px-3 py-2.5 text-sm focus:outline-none"
            style={{ borderColor: "#DEDBD6" }}
            placeholder="0.00"
          />
        </div>
      </div>

      <div className="mb-4">
        <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={LABEL_STYLE}>Description</label>
        <textarea
          rows={3}
          value={form.description}
          onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
          className="w-full border px-3 py-2.5 text-sm focus:outline-none resize-none"
          style={{ borderColor: "#DEDBD6" }}
          placeholder="Describe this instrument for buyers..."
        />
      </div>

      <div className="mb-4">
        <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={LABEL_STYLE}>About This Build (editorial)</label>
        <textarea
          rows={3}
          value={form.about_this_build}
          onChange={e => setForm(f => ({ ...f, about_this_build: e.target.value }))}
          className="w-full border px-3 py-2.5 text-sm focus:outline-none resize-none"
          style={{ borderColor: "#DEDBD6" }}
          placeholder="Materials, inspiration, craftsmanship story..."
        />
      </div>

      {/* Photos */}
      <div className="mb-4">
        <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={LABEL_STYLE}>Photos</label>
        <p className="text-xs leading-relaxed mb-3" style={{ color: "#7A7A7A" }}>
          Add your listing photos here. Your <strong>first photo</strong> is your <strong>primary listing photo</strong> - we use it to create a <strong>clean marketplace version</strong> for catalog, search, homepage features, and other browsing areas across Stringed Collective. This helps every listing look polished, consistent, and professional wherever shoppers browse multiple instruments side by side. Your additional photos appear in your listing gallery, where you can show close-up details, shop context, and your own visual style.
        </p>

        {/* Primary photo guidance */}
        <div className="mb-3 p-3 text-xs leading-relaxed" style={{ backgroundColor: "#F5F3F0", borderLeft: "3px solid #D4A96A" }}>
          <p className="font-semibold mb-1" style={{ color: "#4A3A2A" }}>Primary listing photo</p>
          <p className="mb-2" style={{ color: "#6B5A4A" }}>Your first photo should be a straight-on image of the full instrument, from the top of the headstock to the bottom of the body. For best results:</p>
          <ul className="space-y-0.5 mb-2" style={{ color: "#6B5A4A" }}>
            <li>· Center the instrument in the frame</li>
            <li>· Include the full instrument</li>
            <li>· Leave a little space around the edges</li>
            <li>· Use a simple background</li>
            <li>· Avoid angled shots or tight crops</li>
          </ul>
          <p style={{ color: "#6B5A4A" }}>Only the background and presentation are standardized - your instrument itself is never altered. This helps your listing look its cleanest and most professional in browsing areas where shoppers are comparing multiple instruments.</p>
        </div>

        <div className="flex flex-wrap gap-3 mb-3">
          {form.image_urls.map((url, i) => (
            <div key={i} className="relative w-24 h-24 border" style={{ borderColor: "#DEDBD6" }}>
              <img src={url} alt="" className="w-full h-full object-cover" />
              <button
                onClick={() => onRemoveImage(i)}
                className="absolute top-1 right-1 w-5 h-5 bg-black bg-opacity-60 text-white flex items-center justify-center text-xs rounded-full hover:bg-opacity-80"
              >×</button>
              {i === 0 && (
                <span className="absolute bottom-1 left-1 text-xs bg-black bg-opacity-60 text-white px-1 rounded">Primary</span>
              )}
            </div>
          ))}
          <label className={`w-24 h-24 flex flex-col items-center justify-center border-2 border-dashed cursor-pointer text-xs text-gray-400 hover:bg-gray-50 transition-colors ${uploadingImage ? "border-blue-300 bg-blue-50" : "border-gray-300"}`}>
            <input type="file" accept="image/*" className="hidden" onChange={onUploadImage} disabled={uploadingImage} />
            {uploadingImage ? (
              <div className="w-5 h-5 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
            ) : (
              <><Plus className="w-5 h-5 mb-1" />Add photo</>
            )}
          </label>
        </div>
      </div>

      {/* Status + Availability */}
      <div className="grid sm:grid-cols-3 gap-4 mb-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={LABEL_STYLE}>Status</label>
          <select
            value={form.status}
            onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
            className="w-full border px-3 py-2.5 text-sm focus:outline-none appearance-none"
            style={{ borderColor: "#DEDBD6" }}
          >
            <option value="available">Available</option>
            <option value="reserved">Reserved</option>
            <option value="sold">Sold</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={LABEL_STYLE}>Weight (oz)</label>
          <input
            type="number"
            value={form.weight_oz}
            onChange={e => setForm(f => ({ ...f, weight_oz: e.target.value }))}
            className="w-full border px-3 py-2.5 text-sm focus:outline-none"
            style={{ borderColor: "#DEDBD6" }}
            placeholder="Optional"
          />
        </div>
        <div className="flex flex-col gap-3 pt-5">
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={form.is_available} onChange={e => setForm(f => ({ ...f, is_available: e.target.checked }))} className="w-4 h-4 accent-slate-700" />
            <span style={{ color: "#4A4A4A" }}>Listed as available</span>
          </label>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={form.offers_local_pickup} onChange={e => setForm(f => ({ ...f, offers_local_pickup: e.target.checked }))} className="w-4 h-4 accent-slate-700" />
            <span style={{ color: "#4A4A4A" }}>Offers local pickup</span>
          </label>
        </div>
      </div>

      {form.offers_local_pickup && (
        <div className="mb-4">
          <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={LABEL_STYLE}>Local Pickup Details</label>
          <input
            value={form.local_pickup_details}
            onChange={e => setForm(f => ({ ...f, local_pickup_details: e.target.value }))}
            className="w-full border px-3 py-2.5 text-sm focus:outline-none"
            style={{ borderColor: "#DEDBD6" }}
            placeholder="City, state, availability notes..."
          />
        </div>
      )}

      {/* Shipping */}
      <div className="mb-4">
        <label className="block text-xs font-semibold uppercase tracking-wide mb-3" style={LABEL_STYLE}>Shipping</label>
        <ProductShippingForm form={form} setForm={setForm} />
      </div>

      {/* Specifications */}
      <div className="mb-4">
        <label className="block text-xs font-semibold uppercase tracking-wide mb-3" style={LABEL_STYLE}>Specifications</label>
        <SpecificationsForm
          specs={form.specifications}
          onChange={specs => setForm(f => ({ ...f, specifications: specs }))}
        />
      </div>
    </div>
  );
}