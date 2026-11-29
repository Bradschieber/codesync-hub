import { useState, useRef } from "react";
import Cropper from "react-easy-crop";
import { base44 } from "@/api/base44Client";
import { Loader2, Check, X, Crop } from "lucide-react";

const NAVY = "#1B2B4B";

function toAspectNumber(ratio) {
  if (typeof ratio === "number") return ratio;
  const [w, h] = String(ratio).split("/").map(Number);
  return w > 0 && h > 0 ? w / h : 4 / 3;
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/**
 * Lets the builder pick one of their uploaded photos and crop it to a fixed
 * shape (the 4:3 builder card, or the wide storefront banner). Cropping is
 * handled by react-easy-crop: the photo always fills the frame, zoom stays
 * centered, and drag plus pinch work on phones.
 */
export default function PhotoCropPicker({
  label,
  description,
  sources = [],
  sourceData = {},
  value,
  onChange,
  aspectRatio = 4 / 3,
  exportWidth = 1200,
  exportHeight = 900,
  emptyHint = "Add a photo above, then crop it here.",
}) {
  const aspect = toAspectNumber(aspectRatio);
  const [cropMode, setCropMode] = useState(false);
  const [choosing, setChoosing] = useState(false);
  const [imageSrc, setImageSrc] = useState(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedArea, setCroppedArea] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const objectUrlRef = useRef(null);

  function releaseObjectUrl() {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
  }

  async function openCrop(url) {
    setError(null);
    setChoosing(false);
    try {
      let src = sourceData[url];
      if (!src) {
        const res = await fetch(url);
        const blob = await res.blob();
        src = URL.createObjectURL(blob);
        objectUrlRef.current = src;
      }
      setCrop({ x: 0, y: 0 });
      setZoom(1);
      setCroppedArea(null);
      setImageSrc(src);
      setCropMode(true);
    } catch {
      setError("Couldn't load that photo to crop. Try uploading it again.");
    }
  }

  function closeCrop() {
    setCropMode(false);
    setImageSrc(null);
    setCroppedArea(null);
    setZoom(1);
    releaseObjectUrl();
  }

  async function handleSave() {
    if (!croppedArea || !imageSrc) return;
    setSaving(true);
    try {
      const img = await loadImage(imageSrc);
      const canvas = document.createElement("canvas");
      canvas.width = exportWidth;
      canvas.height = exportHeight;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(
        img,
        croppedArea.x,
        croppedArea.y,
        croppedArea.width,
        croppedArea.height,
        0,
        0,
        exportWidth,
        exportHeight
      );
      const blob = await new Promise(r => canvas.toBlob(r, "image/jpeg", 0.92));
      const file = new File([blob], "crop.jpg", { type: "image/jpeg" });
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      onChange(file_url);
      closeCrop();
    } catch (err) {
      console.error("Crop save error:", err);
      setError("Couldn't save that crop. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      {label && <p className="text-sm font-semibold mb-1" style={{ color: "#1A1A1A" }}>{label}</p>}
      {description && <p className="text-xs leading-relaxed mb-3" style={{ color: "#7A7A7A" }}>{description}</p>}

      {sources.length === 0 ? (
        <div
          className="border-2 border-dashed flex items-center justify-center text-center px-4 py-8"
          style={{ borderColor: "#E3E0D8", backgroundColor: "#FAFAF8" }}
        >
          <p className="text-xs" style={{ color: "#9A9A9A" }}>{emptyHint}</p>
        </div>
      ) : value && !choosing ? (
        <div className="space-y-2">
          <div className="relative overflow-hidden border" style={{ aspectRatio: `${aspect}`, borderColor: "#E3E0D8", backgroundColor: "#F4F4F4" }}>
            <img src={value} alt={label || "Preview"} className="w-full h-full object-cover" />
          </div>
          <div className="flex gap-2 items-center">
            <button
              type="button"
              onClick={() => setChoosing(true)}
              className="text-xs font-medium px-3 py-1.5 border"
              style={{ borderColor: "#DEDBD6", color: "#5A5A5A" }}
            >
              Change
            </button>
            <button type="button" onClick={() => onChange("")} className="text-xs" style={{ color: "#C0392B" }}>
              Remove
            </button>
          </div>
        </div>
      ) : (
        <div>
          <p className="text-xs mb-2" style={{ color: "#7A7A7A" }}>Choose a photo to crop:</p>
          <div className="grid grid-cols-3 gap-2">
            {sources.map((url, i) => (
              <button
                key={i}
                type="button"
                onClick={() => openCrop(url)}
                className="relative overflow-hidden border aspect-square group"
                style={{ borderColor: "#E3E0D8", backgroundColor: "#F4F4F4" }}
              >
                <img src={url} alt="" className="w-full h-full object-cover" />
                <span
                  className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ backgroundColor: "rgba(27,43,75,0.45)" }}
                >
                  <Crop className="w-5 h-5 text-white" />
                </span>
              </button>
            ))}
          </div>
          {value && (
            <button type="button" onClick={() => setChoosing(false)} className="text-xs mt-2" style={{ color: "#7A7A7A" }}>
              Keep current
            </button>
          )}
        </div>
      )}

      {error && <p className="text-xs mt-2" style={{ color: "#C0392B" }}>{error}</p>}

      {cropMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: "rgba(0,0,0,0.6)" }}>
          <div className="bg-white w-full max-w-lg overflow-hidden flex flex-col" style={{ maxHeight: "90vh" }}>
            <div className="px-5 py-4 border-b flex items-center justify-between flex-shrink-0" style={{ borderColor: "#E3E0D8" }}>
              <h3 className="text-sm font-bold" style={{ color: "#1A1A1A" }}>Crop your photo</h3>
              <button type="button" onClick={closeCrop}>
                <X className="w-4 h-4" style={{ color: "#9A9A9A" }} />
              </button>
            </div>

            <div className="p-5 overflow-y-auto flex-1">
              <p className="text-xs mb-4" style={{ color: "#7A7A7A" }}>
                Drag to reposition. Pinch on your phone, or use the slider, to zoom. This is exactly how the photo will appear.
              </p>

              <div
                className="relative w-full overflow-hidden select-none"
                style={{ aspectRatio: `${aspect}`, backgroundColor: "#111111" }}
              >
                {imageSrc && (
                  <Cropper
                    image={imageSrc}
                    crop={crop}
                    zoom={zoom}
                    aspect={aspect}
                    minZoom={1}
                    maxZoom={4}
                    showGrid={false}
                    zoomWithScroll
                    restrictPosition
                    objectFit="cover"
                    onCropChange={setCrop}
                    onZoomChange={setZoom}
                    onCropComplete={(_, pixels) => setCroppedArea(pixels)}
                    style={{
                      containerStyle: { position: "absolute", inset: 0 },
                      cropAreaStyle: { border: "2px solid #FFFFFF" },
                    }}
                  />
                )}
              </div>

              <div className="mt-4 flex items-center gap-3">
                <span className="text-xs" style={{ color: "#7A7A7A" }}>Zoom</span>
                <input
                  type="range"
                  min="1"
                  max="4"
                  step="0.01"
                  value={zoom}
                  onChange={e => setZoom(parseFloat(e.target.value))}
                  className="flex-1"
                  style={{ accentColor: NAVY }}
                />
                <span className="text-xs w-8 text-right" style={{ color: "#9A9A9A" }}>{zoom.toFixed(1)}x</span>
              </div>
            </div>

            <div className="px-5 py-4 border-t flex items-center justify-end gap-2 flex-shrink-0" style={{ borderColor: "#E3E0D8" }}>
              <button
                type="button"
                onClick={closeCrop}
                className="text-sm font-medium px-4 py-2 border"
                style={{ borderColor: "#DEDBD6", color: "#5A5A5A" }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={saving || !croppedArea}
                className="text-sm font-semibold px-5 py-2 text-white flex items-center gap-2 disabled:opacity-50"
                style={{ backgroundColor: NAVY }}
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                {saving ? "Saving..." : "Save photo"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}