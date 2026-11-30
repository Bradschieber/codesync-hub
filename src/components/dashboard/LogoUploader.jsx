import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Loader2 } from "lucide-react";

/** Shop logo upload used by the go-live checklist. */
export default function LogoUploader({ logoUrl, onChange }) {
  const [uploading, setUploading] = useState(false);

  async function handleFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      onChange(file_url);
    } finally {
      setUploading(false);
    }
    e.target.value = "";
  }

  return (
    <div>
      <label className="block text-xs font-semibold mb-1" style={{ color: "#5A5A5A" }}>Shop logo</label>
      <p className="text-xs mb-3" style={{ color: "#9A9A9A" }}>Appears in your storefront header and on buyer-facing pages.</p>
      {logoUrl && (
        <div className="mb-3 w-32 h-20 flex items-center justify-center border" style={{ borderColor: "#E3E0D8", backgroundColor: "#FAFAF8" }}>
          <img src={logoUrl} alt="Shop logo" className="max-w-full max-h-full object-contain p-2" />
        </div>
      )}
      <div className="flex items-center gap-3">
        <label className="cursor-pointer border px-4 py-2 text-sm font-medium transition-colors" style={{ borderColor: "#DEDBD6", color: "#4A4A4A" }}>
          {uploading ? <span className="flex items-center gap-1.5"><Loader2 className="w-3.5 h-3.5 animate-spin" /> Uploading...</span> : logoUrl ? "Change logo" : "Upload logo"}
          <input type="file" accept="image/*" className="hidden" onChange={handleFile} disabled={uploading} />
        </label>
        {logoUrl && (
          <button type="button" onClick={() => onChange("")} className="text-xs font-medium" style={{ color: "#B00020" }}>
            Remove
          </button>
        )}
      </div>
    </div>
  );
}