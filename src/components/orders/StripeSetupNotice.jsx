import { AlertCircle } from "lucide-react";

export default function StripeSetupNotice() {
  return (
    <div className="flex items-start gap-2 p-3 rounded-lg bg-stone-50 border border-stone-200 text-sm text-stone-600">
      <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
      <span>Card payments are being set up. Please check back shortly.</span>
    </div>
  );
}