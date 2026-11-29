import { useState, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { Upload, X, Loader2 } from "lucide-react";

function readAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/**
 * One dropzone for 1–3 photos. Uploads each file, then reports the public URL
 * plus a local data URL (so the crop tools can crop without a network round-trip).
 */
export default function PhotoPoolUploader({ photos = [], onAdd, onRemove, max = 3 }) {
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef(null);

  async function handleFiles(e) {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);
    try {
      const remaining = Math.max(0, max - photos.length);
      const batch = files.slice(0, remaining);
      for (const file of batch) {
        const { file_url } = await base44.integrations.Core.UploadFile({ file });
        let dataUrl = null;
        try {
          dataUrl = await readAsDataUrl(file);
        } catch {
          dataUrl = null;
        }
        onAdd(file_url, dataUrl);
      }
    } catch (err) {
      console.error("Photo upload error:", err);
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  const canAdd = photos.length < max;

  return (
    <div>
      <div className="grid grid-cols-3 gap-3 mb-3">
        {photos.map((url, i) => (
          <div key={i} className="relative group overflow-hidden border aspect-square" style={{ borderColor: "#E3E0D8", backgroundColor: "#F4F4F4" }}>
            <img src={url} alt="" className="w-full h-full object-cover" />
            <button
              type="button"
              onClick={() => onRemove(url)}
              className="absolute top-1.5 right-1.5 bg-black/50 text-white p-1"
              aria-label="Remove photo"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        ))}

        {canAdd && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="flex flex-col items-center justify-center aspect-square border-2 border-dashed transition-colors disabled:opacity-50"
            style={{ borderColor: "#9B1B30", backgroundColor: "#F9E5E8", color: "#7A1526" }}
            onMouseEnter={e => { if (!uploading) { e.currentTarget.style.borderColor = "#7A1526"; e.currentTarget.style.color = "#5C0F1C"; } }}
            onMouseLeave={e => { if (!uploading) { e.currentTarget.style.borderColor = "#9B1B30"; e.currentTarget.style.color = "#7A1526"; } }}
          >
            {uploading ? <Loader2 className="w-7 h-7 animate-spin" /> : (
              <>
                <Upload className="w-7 h-7 mb-2" />
                <span className="text-xs font-medium">Add photo</span>
              </>
            )}
          </button>
        )}
      </div>

      <p className="text-xs" style={{ color: "#9A9A9A" }}>
        {photos.length} of {max} photos added. Phone photos are fine.
      </p>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={handleFiles}
      />
    </div>
  );
}