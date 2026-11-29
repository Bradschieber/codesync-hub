import { useState, useRef, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Loader2, Check, X, Crop } from "lucide-react";

const NAVY = "#1B2B4B";

/**
 * Lets the builder pick one of their uploaded photos and crop it to a fixed
 * aspect ratio (e.g. the 4:3 builder card, or a wide 16:5 storefront banner).
 * Works on phones: pointer events handle both touch and mouse.
 */
export default function PhotoCropPicker({
  label,
  description,
  sources = [],
  sourceData = {},
  value,
  onChange,
  aspectRatio = "4/3",
  exportWidth = 1200,
  exportHeight = 900,
  emptyHint = "Add a photo above, then crop it here.",
}) {
  const [cropMode, setCropMode] = useState(false);
  const [choosing, setChoosing] = useState(false);
  const [imgEl, setImgEl] = useState(null);
  const [objectUrl, setObjectUrl] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [saving, setSaving] = useState(false);
  const [frameSize, setFrameSize] = useState({ w: 0, h: 0 });
  const [error, setError] = useState(null);

  const frameRef = useRef(null);
  const dragRef = useRef({ active: false, startX: 0, startY: 0, baseX: 0, baseY: 0 });

  useEffect(() => {
    if (cropMode && frameRef.current) {
      const rect = frameRef.current.getBoundingClientRect();
      setFrameSize({ w: rect.width, h: rect.height });
    }
  }, [cropMode]);

  const coverScale = imgEl && frameSize.w > 0
    ? Math.max(frameSize.w / imgEl.naturalWidth, frameSize.h / imgEl.naturalHeight)
    : 1;

  useEffect(() => {
    if (cropMode && imgEl && frameSize.w > 0) {
      const dispW = imgEl.naturalWidth * coverScale;
      const dispH = imgEl.naturalHeight * coverScale;
      setOffset({ x: (frameSize.w - dispW) / 2, y: (frameSize.h - dispH) / 2 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cropMode, imgEl, frameSize.w]);

  async function openCrop(url) {
    setError(null);
    setChoosing(false);
    try {
      let src = sourceData[url];
      let revoke = null;
      if (!src) {
        const res = await fetch(url);
        const blob = await res.blob();
        src = URL.createObjectURL(blob);
        revoke = src;
      }
      const img = new Image();
      img.onload = () => {
        setImgEl(img);
        setObjectUrl(revoke);
        setCropMode(true);
        setZoom(1);
      };
      img.onerror = () => {
        if (revoke) URL.revokeObjectURL(revoke);
        setError("Couldn't load that photo to crop. Try uploading it again.");
      };
      img.src = src;
    } catch {
      setError("Couldn't load that photo to crop. Try uploading it again.");
    }
  }

  function cleanup() {
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    setCropMode(false);
    setImgEl(null);
    setObjectUrl(null);
    setZoom(1);
  }

  function clampOffset(x, y, z) {
    if (!imgEl || frameSize.w === 0) return { x, y };
    const dispW = imgEl.naturalWidth * coverScale * z;
    const dispH = imgEl.naturalHeight * coverScale * z;
    return {
      x: Math.min(0, Math.max(frameSize.w - dispW, x)),
      y: Math.min(0, Math.max(frameSize.h - dispH, y)),
    };
  }

  function onPointerDown(e) {
    if (!imgEl) return;
    dragRef.current = { active: true, startX: e.clientX, startY: e.clientY, baseX: offset.x, baseY: offset.y };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  }
  function onPointerMove(e) {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setOffset(clampOffset(dragRef.current.baseX + dx, dragRef.current.baseY + dy, zoom));
  }
  function onPointerUp() {
    dragRef.current.active = false;
  }

  function handleZoom(e) {
    const nz = parseFloat(e.target.value);
    const eff = coverScale * zoom;
    const cx = (frameSize.w / 2 - offset.x) / eff;
    const cy = (frameSize.h / 2 - offset.y) / eff;
    const nx = frameSize.w / 2 - cx * coverScale * nz;
    const ny = frameSize.h / 2 - cy * coverScale * nz;
    setOffset(clampOffset(nx, ny, nz));
    setZoom(nz);
  }

  async function handleSave() {
    setSaving(true);
    try {
      const canvas = document.createElement("canvas");
      canvas.width = exportWidth;
      canvas.height = exportHeight;
      const ctx = canvas.getContext("2d");
      const eff = coverScale * zoom;
      const sx = -offset.x / eff;
      const sy = -offset.y / eff;
      const sw = frameSize.w / eff;
      const sh = frameSize.h / eff;
      ctx.drawImage(imgEl, sx, sy, sw, sh, 0, 0, exportWidth, exportHeight);
      const blob = await new Promise(r => canvas.toBlob(r, "image/jpeg", 0.92));
      const file = new File([blob], "crop.jpg", { type: "image/jpeg" });
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      onChange(file_url);
      cleanup();
    } catch (err) {
      console.error("Crop save error:", err);
      setError("Couldn't save that crop. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  const showChooser = sources.length > 0 && (!value || choosing);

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
          <div className="relative overflow-hidden border" style={{ aspectRatio, borderColor: "#E3E0D8", backgroundColor: "#F4F4F4" }}>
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
              <button type="button" onClick={cleanup}>
                <X className="w-4 h-4" style={{ color: "#9A9A9A" }} />
              </button>
            </div>

            <div className="p-5 overflow-y-auto flex-1">
              <p className="text-xs mb-4" style={{ color: "#7A7A7A" }}>
                Drag to reposition and use the slider to zoom. This is exactly how the photo will appear.
              </p>

              <div
                ref={frameRef}
                className="relative overflow-hidden select-none mx-auto cursor-grab active:cursor-grabbing touch-none"
                style={{ aspectRatio, width: "100%", backgroundColor: "#F4F4F4" }}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerUp}
              >
                {imgEl && frameSize.w > 0 && (
                  <img
                    src={imgEl.src}
                    alt="Crop"
                    draggable={false}
                    className="absolute top-0 left-0 pointer-events-none"
                    style={{
                      width: imgEl.naturalWidth * coverScale * zoom,
                      height: imgEl.naturalHeight * coverScale * zoom,
                      transform: `translate(${offset.x}px, ${offset.y}px)`,
                    }}
                  />
                )}
              </div>

              <div className="mt-4 flex items-center gap-3">
                <span className="text-xs" style={{ color: "#7A7A7A" }}>Zoom</span>
                <input
                  type="range"
                  min="1"
                  max="3"
                  step="0.01"
                  value={zoom}
                  onChange={handleZoom}
                  className="flex-1"
                  style={{ accentColor: NAVY }}
                />
                <span className="text-xs w-8 text-right" style={{ color: "#9A9A9A" }}>{zoom.toFixed(1)}x</span>
              </div>
            </div>

            <div className="px-5 py-4 border-t flex items-center justify-end gap-2 flex-shrink-0" style={{ borderColor: "#E3E0D8" }}>
              <button
                type="button"
                onClick={cleanup}
                className="text-sm font-medium px-4 py-2 border"
                style={{ borderColor: "#DEDBD6", color: "#5A5A5A" }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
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