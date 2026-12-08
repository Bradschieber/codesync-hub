import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { X, AlertTriangle } from "lucide-react";

export default function DeclineRequestModal({ request, onClose, onDeclined }) {
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  async function handleDecline() {
    if (saving) return;
    setSaving(true);
    setError(null);
    try {
      const res = await base44.functions.invoke("declineCustomBuildRequest", {
        requestId: request.id,
        reason,
      });
      if (!res.data?.success) {
        setError(res.data?.error || "Could not decline this request. Please try again.");
        return;
      }
      onDeclined?.();
      onClose();
    } catch (err) {
      setError(err?.response?.data?.error || err?.message || "Could not decline this request. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-2xl w-full max-w-md shadow-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-red-500" />
            <h3 className="text-base font-bold text-stone-800">Decline Request</h3>
          </div>
          <button onClick={onClose} className="p-1 text-stone-400 hover:text-stone-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-sm text-stone-600 mb-4">
          You're declining the request from <strong>{request.customer_name}</strong>. They will be notified by email.
        </p>

        <div className="mb-5">
          <label className="block text-xs font-medium text-stone-600 mb-1">
            Reason <span className="text-stone-400 font-normal">(optional - shown to buyer)</span>
          </label>
          <textarea
            rows={3}
            value={reason}
            onChange={e => setReason(e.target.value)}
            placeholder="e.g. Current schedule is full, not taking requests for this instrument type, etc."
            className="w-full border border-stone-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-300 resize-none"
          />
        </div>

        {error && <p className="text-sm text-red-600 mb-3">{error}</p>}

        <div className="flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 border border-stone-300 text-stone-600 py-2.5 rounded-xl text-sm font-medium hover:bg-stone-50"
          >
            Cancel
          </button>
          <button
            onClick={handleDecline}
            disabled={saving}
            className="flex-1 bg-red-600 hover:bg-red-500 text-white py-2.5 rounded-xl text-sm font-semibold disabled:opacity-50"
          >
            {saving ? "Declining..." : "Decline Request"}
          </button>
        </div>
      </div>
    </div>
  );
}