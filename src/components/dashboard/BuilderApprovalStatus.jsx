import { Link } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import { paymentsConnected } from "@/lib/checklist";

/**
 * Shown on the builder dashboard once an admin has approved the storefront.
 * States what is still between the builder and their first order.
 */
export default function BuilderApprovalStatus({ profile }) {
  if (!profile?.is_approved) return null;

  const connected = paymentsConnected(profile);
  const live = profile.storefront_live === true;

  return (
    <div className="mb-6 border p-6" style={{ borderColor: "#BBF7D0", backgroundColor: "#F4FBF6" }}>
      <div className="flex items-start gap-3">
        <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5" style={{ color: "#4A9A6A" }} />
        <div>
          <p className="text-base font-bold" style={{ color: "#1A5A3A" }}>Your storefront is approved.</p>
          {!connected && (
            <p className="text-sm leading-relaxed mt-1.5" style={{ color: "#3A6A4A" }}>
              <Link to="/BuilderChecklistItem?item=payments" className="font-semibold underline" style={{ color: "#1A5A3A" }}>
                Connect Stripe
              </Link>{" "}
              to start taking orders.
            </p>
          )}
          {!live && (
            <p className="text-sm leading-relaxed mt-1.5" style={{ color: "#3A6A4A" }}>
              We'll let you know when your storefront goes live.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}