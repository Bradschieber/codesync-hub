import { DollarSign, Shield, CheckCircle2 } from "lucide-react";

const NAVY = "#1B2B4B";

const PAYOUT_STATUS_CONFIG = {
  pending:                 { label: "Pending",                   color: "#6B7280", bg: "#F9FAFB" },
  held_first_sale:         { label: "Held - First Sale",         color: "#7A1526", bg: "#F9E5E8" },
  held_first_custom_deposit: { label: "Deposit Awaiting Approval", color: "#7A1526", bg: "#F9E5E8" },
  held_tracking_unverified:{ label: "Held - Tracking Unverified", color: "#1E40AF", bg: "#DBEAFE" },
  held_dispute:            { label: "Held - Dispute",            color: "#991B1B", bg: "#FEE2E2" },
  held_admin:              { label: "Held - Admin",              color: "#374151", bg: "#F3F4F6" },
  awaiting_release:        { label: "Awaiting Release",          color: "#065F46", bg: "#D1FAE5" },
  partially_released:      { label: "Partially Released",        color: "#7A4A10", bg: "#FDF3E3" },
  fully_released:          { label: "Paid Out",                  color: "#166534", bg: "#DCFCE7" },
  payout_failed:           { label: "Payout Failed",             color: "#991B1B", bg: "#FEE2E2" },
};

function StatusBadge({ status, isAdmin }) {
  const cfg = PAYOUT_STATUS_CONFIG[status] || PAYOUT_STATUS_CONFIG.pending;
  // A failed transfer is an internal problem: builders see that it is delayed,
  // never the raw failure.
  const label = status === "payout_failed" && !isAdmin
    ? "Payout delayed - we're on it"
    : cfg.label;
  return (
    <span className="inline-block text-xs font-semibold px-2.5 py-1 rounded-full"
      style={{ backgroundColor: cfg.bg, color: cfg.color }}>
      {label}
    </span>
  );
}

function money(value) {
  return `$${(Number(value) || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/** The builder's share of the card fee: sales tax carries none of it. */
function builderCardFee(fee, total, tax) {
  const f = Number(fee) || 0;
  const t = Number(total) || 0;
  const x = Number(tax) || 0;
  if (t <= 0 || x <= 0) return f;
  return Math.round(f * ((t - x) / t) * 100) / 100;
}

/** The part of the card fee the platform covers on the tax portion. */
function absorbedFee(fee, total, tax) {
  if (fee === null || fee === undefined) return 0;
  return Math.round(((Number(fee) || 0) - builderCardFee(fee, total, tax)) * 100) / 100;
}

function AbsorbedLine({ amount }) {
  if (!amount || amount <= 0) return null;
  return (
    <div className="flex justify-between text-xs text-stone-400">
      <span>Card fee on sales tax (covered by Stringed Collective)</span>
      <span>{money(amount)}</span>
    </div>
  );
}

/** Whether the deposit or final share has actually been transferred for this order. */
function transferState(instructions, type, isAdmin) {
  const list = (instructions || []).filter(ti => ti.type === type);
  const paid = list.find(ti => ti.status === "succeeded" || ti.stripe_transfer_id || ti.actual_release_date);
  if (paid) return { done: true, label: "Transferred", transferId: paid.stripe_transfer_id || null };
  if (list.some(ti => ti.status === "failed")) {
    return { done: false, label: isAdmin ? "Transfer failed" : "Delayed - we're on it", transferId: null };
  }
  const ready = list.find(ti => ti.status === "ready_for_transfer");
  if (ready) return { done: false, label: "Ready to transfer", transferId: null };
  const cancelled = list.length > 0 && list.every(ti => ti.status === "cancelled");
  return { done: false, label: cancelled ? "Not payable" : "Not transferred yet", transferId: null };
}

function PartLine({ title, gross, platformFee, stripeFee, absorbed, net, state }) {
  return (
    <div className="rounded-lg border border-stone-200 p-3 space-y-1">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-stone-800">{title}</p>
        <p className="text-sm font-semibold text-stone-700">{money(gross)}</p>
      </div>
      <div className="flex justify-between text-xs text-stone-500">
        <span>Stringed Collective Fee (5%)</span>
        <span>−{money(platformFee)}</span>
      </div>
      <div className="flex justify-between text-xs text-stone-500">
        <span>Stripe Processing Fee</span>
        <span>{stripeFee === null || stripeFee === undefined ? "—" : `−${money(stripeFee)}`}</span>
      </div>
      <AbsorbedLine amount={absorbed} />
      <div className="flex justify-between text-xs font-semibold text-stone-700 pt-1 border-t border-stone-100">
        <span>Builder Net</span>
        <span style={{ color: NAVY }}>{money(net)}</span>
      </div>
      <div className="flex items-center gap-1.5 pt-1">
        {state.done
          ? <CheckCircle2 className="w-3.5 h-3.5 text-green-600" />
          : <span className="w-3.5 h-3.5 rounded-full border-2 border-stone-300 flex-shrink-0" />}
        <span className={`text-xs font-medium ${state.done ? "text-green-700" : "text-stone-500"}`}>
          {state.label}
        </span>
        {state.transferId && <span className="text-xs font-mono text-stone-400 truncate">{state.transferId}</span>}
      </div>
    </div>
  );
}

export default function PayoutBreakdown({ order, showAdminDetail = false, instructions = null }) {
  const isCustom = order.order_type === "custom";
  const isAdmin = !!showAdminDetail;
  const gross = order.total_gross_amount || order.total_amount || 0;
  const tax = order.tax_amount || 0;
  const platformFee = order.platform_fee_amount || (gross * 0.05);
  const stripeFee = order.stripe_fee_amount || order.stripe_fee_estimated || null;
  const builderStripeFee = stripeFee === null ? null : builderCardFee(stripeFee, gross, tax);
  const absorbed = absorbedFee(stripeFee, gross, tax);
  const builderNet = order.builder_net_payout_expected || (gross - tax - platformFee - (builderStripeFee || 0));

  const depositGross = order.deposit_amount_paid || order.deposit_amount || 0;
  const depositTax = order.tax_amount_deposit || 0;
  const depositFee = order.deposit_stripe_fee_amount ?? null;
  const finalGross = order.final_balance_amount_paid || order.final_balance_amount || 0;
  const finalTax = order.tax_amount_final || 0;
  const finalFee = order.final_balance_stripe_fee_amount ?? null;
  const depositNet = order.deposit_builder_net ?? (depositGross - depositTax) * 0.95;
  const finalNet = order.final_balance_builder_net ?? (finalGross - finalTax) * 0.95;
  const totalNet = depositNet + finalNet;
  const depositState = transferState(instructions, "deposit_release", isAdmin);
  const finalState = transferState(instructions, "final_payout", isAdmin);
  const transferredSoFar = (depositState.done ? depositNet : 0) + (finalState.done ? finalNet : 0);

  return (
    <div className="border border-stone-200 rounded-xl p-4 space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-wider text-stone-400 flex items-center gap-1.5">
          <DollarSign className="w-3.5 h-3.5" /> Payout Summary
        </p>
        <StatusBadge status={order.payout_status || "pending"} isAdmin={isAdmin} />
      </div>

      {isCustom ? (
        <>
          <div className="space-y-2">
            <PartLine
              title="Deposit"
              gross={Math.max(depositGross - depositTax, 0)}
              platformFee={order.deposit_platform_fee_amount ?? Math.max(depositGross - depositTax, 0) * 0.05}
              stripeFee={depositFee === null ? null : builderCardFee(depositFee, depositGross, depositTax)}
              absorbed={absorbedFee(depositFee, depositGross, depositTax)}
              net={depositNet}
              state={depositState}
            />
            <PartLine
              title="Final balance"
              gross={Math.max(finalGross - finalTax, 0)}
              platformFee={order.final_balance_platform_fee_amount ?? Math.max(finalGross - finalTax, 0) * 0.05}
              stripeFee={finalFee === null ? null : builderCardFee(finalFee, finalGross, finalTax)}
              absorbed={absorbedFee(finalFee, finalGross, finalTax)}
              net={finalNet}
              state={finalState}
            />
          </div>

          <div className="space-y-1.5 text-sm pt-2 border-t border-stone-200">
            <div className="flex justify-between font-bold text-stone-800">
              <span>Total to builder</span>
              <span style={{ color: NAVY }}>{money(totalNet)}</span>
            </div>
            <div className="flex justify-between text-stone-600">
              <span>Transferred so far</span>
              <span className="font-semibold">{money(transferredSoFar)} of {money(totalNet)}</span>
            </div>
          </div>
        </>
      ) : (
        <div className="space-y-1.5 text-sm">
          <div className="flex justify-between text-stone-700">
            <span>Sale Amount</span>
            <span className="font-medium">{money(gross - tax)}</span>
          </div>
          {tax > 0 && (
            <div className="flex justify-between text-xs text-stone-400">
              <span>Sales tax (remitted to the state)</span>
              <span>{money(tax)}</span>
            </div>
          )}
          <div className="flex justify-between text-stone-500">
            <span>Stringed Collective Fee (5%)</span>
            <span>−{money(platformFee)}</span>
          </div>
          <div className="flex justify-between text-stone-500">
            <span className="flex items-center gap-1">
              Stripe Processing Fee
              {!stripeFee && <span className="text-xs text-stone-400">(est.)</span>}
            </span>
            <span>−{money(builderStripeFee ?? gross * 0.029 + 0.30)}</span>
          </div>
          <AbsorbedLine amount={absorbed} />
          <div className="flex justify-between font-bold text-stone-800 pt-1.5 border-t border-stone-200">
            <span>Builder Net Payout</span>
            <span style={{ color: NAVY }}>{money(builderNet)}</span>
          </div>
        </div>
      )}

      {order.is_first_transaction && (
        <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-50 border border-amber-200">
          <Shield className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-semibold text-amber-800">First Sale Protection Active</p>
            <p className="text-xs text-amber-700 mt-0.5">
              {isCustom
                ? "The final balance is held until delivery is confirmed by the buyer or admin. Deposits are not held - they reach the builder as soon as they are approved."
                : "Payout is held until delivery is confirmed by the buyer or admin. This protects all parties on your first transaction."}
            </p>
          </div>
        </div>
      )}

      {showAdminDetail && (order.stripe_payment_intent_id || order.stripe_final_payment_intent_id) && (
        <div className="text-xs text-stone-400 pt-1 border-t border-stone-100 space-y-0.5">
          {order.stripe_payment_intent_id && <p>PI: <span className="font-mono">{order.stripe_payment_intent_id}</span></p>}
          {order.stripe_charge_id && <p>Charge: <span className="font-mono">{order.stripe_charge_id}</span></p>}
          {order.stripe_final_payment_intent_id && <p>Final PI: <span className="font-mono">{order.stripe_final_payment_intent_id}</span></p>}
          {order.stripe_final_charge_id && <p>Final Charge: <span className="font-mono">{order.stripe_final_charge_id}</span></p>}
          {order.stripe_account_id_destination && <p>Destination: <span className="font-mono">{order.stripe_account_id_destination}</span></p>}
        </div>
      )}
    </div>
  );
}