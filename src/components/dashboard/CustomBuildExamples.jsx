import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Hammer, Upload, X } from "lucide-react";

export default function CustomBuildExamples({ form, setForm }) {
  const [uploading, setUploading] = useState(false);

  const examples = form.custom_build_examples || [];

  async function handleUpload(e) {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    setUploading(true);
    for (const file of files) {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setForm(prev => ({
        ...prev,
        custom_build_examples: [
          ...(prev.custom_build_examples || []),
          { image_url: file_url, caption: "", title: "", description: "" }
        ]
      }));
    }
    setUploading(false);
    e.target.value = "";
  }

  function updateField(index, field, value) {
    const updated = examples.map((ex, i) => i === index ? { ...ex, [field]: value } : ex);
    setForm({ ...form, custom_build_examples: updated });
  }

  // Removing a photo removes its title and notes with it.
  function remove(index) {
    setForm({ ...form, custom_build_examples: examples.filter((_, i) => i !== index) });
  }

  return (
    <div className="border p-5" style={{ borderColor: "#D8D4CC", backgroundColor: "#FFFFFF" }}>
      <div className="flex items-center gap-2 mb-1">
        <Hammer className="w-4 h-4" style={{ color: "#2F3E55" }} />
        <p className="text-sm font-bold" style={{ color: "#1A1A1A" }}>Custom Build Examples <span className="font-normal" style={{ color: "#9A9A9A" }}>(optional)</span></p>
      </div>
      <p className="text-xs leading-relaxed mb-4" style={{ color: "#7A7A7A" }}>
        Add photos of past custom work. An optional title and notes can be added to each - these appear on hover on your public storefront.
      </p>

      <div className="space-y-4 mb-4">
        {examples.map((ex, i) => (
          <div key={i} className="flex gap-3 items-start">
            {/* Thumbnail */}
            <div className="relative flex-shrink-0 w-20 h-20">
              <img src={ex.image_url} alt="" className="w-full h-full object-cover" style={{ border: "1px solid #E3E0D8" }} />
              <button
                type="button"
                onClick={() => remove(i)}
                className="absolute top-1 right-1 bg-black/50 text-white p-1"
                aria-label="Remove photo"
              >
                <X className="w-3 h-3" />
              </button>
            </div>

            {/* Metadata fields */}
            <div className="flex-1 space-y-2">
              <input
                type="text"
                value={ex.title || ""}
                onChange={e => updateField(i, "title", e.target.value)}
                placeholder="Project title (optional)"
                className="w-full border px-2.5 py-1.5 text-xs focus:outline-none bg-white"
                style={{ borderColor: "#DEDBD6" }}
              />
              <textarea
                rows={2}
                value={ex.description || ""}
                onChange={e => updateField(i, "description", e.target.value)}
                placeholder="Short notes - materials, specs, or anything worth sharing (optional)"
                className="w-full border px-2.5 py-1.5 text-xs focus:outline-none resize-none bg-white"
                style={{ borderColor: "#DEDBD6" }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Upload button */}
      <label
        className={`flex items-center gap-2 px-4 py-2.5 border-2 border-dashed cursor-pointer transition-colors w-full justify-center ${uploading ? "opacity-50 pointer-events-none" : ""}`}
        style={{ borderColor: "#9B1B30", backgroundColor: "#F9E5E8", color: "#7A1526" }}
        onMouseEnter={e => { e.currentTarget.style.borderColor = "#7A1526"; e.currentTarget.style.color = "#5C0F1C"; }}
        onMouseLeave={e => { e.currentTarget.style.borderColor = "#9B1B30"; e.currentTarget.style.color = "#7A1526"; }}
      >
        <input type="file" accept="image/*" multiple className="hidden" onChange={handleUpload} disabled={uploading} />
        {uploading ? (
          <div className="w-4 h-4 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: "#7A1526", borderTopColor: "transparent" }} />
        ) : (
          <>
            <Upload className="w-4 h-4" />
            <span className="text-xs font-medium">Add Photos</span>
          </>
        )}
      </label>
    </div>
  );
}