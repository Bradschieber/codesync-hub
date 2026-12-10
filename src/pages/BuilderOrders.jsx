import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { utcToLocalDate } from "@/lib/dates";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ShoppingBag, ChevronLeft, Package, ChevronDown, ChevronUp, Calendar, Save, AlertCircle, CheckCircle2 } from "lucide-react";
import PurchaseAgreementButton from "../components/orders/PurchaseAgreementButton";
import { format } from "date-fns";
import { formatItemPrice, itemPrice } from "@/lib/orderItems";
import FulfillmentStatusBadge from "../components/orders/FulfillmentStatusBadge";
import OrderProgressTracker from "../components/orders/OrderProgressTracker";
import BuildUpdateComposer from "../components/orders/BuildUpdateComposer";
import BuildUpdatesFeed from "../components/orders/BuildUpdatesFeed";
import OrderTrackingManagement from "../components/orders/OrderTrackingManagement";
import PayoutBreakdown from "../components/orders/PayoutBreakdown";
import BuilderCustomOrderControls from "../components/orders/BuilderCustomOrderControls";
import ShipToBlock from "../components/orders/ShipToBlock";

export default function BuilderOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [expanded, setExpanded] = useState({});
  const [updating, setUpdating] = useState({});
  const [feedVersion, setFeedVersion] = useState({});

  useEffect(() => { loadOrders(); }, []);

  async function loadOrders() {
    try {
      const u = await base44.auth.me();
      const profiles = await base44.entities.UserProfile.filter({ user_id: u.id });
      if (profiles.length > 0) {
        const p = profiles[0];
        setProfile(p);
        const allOrders = await base44.entities.Order.list("-created_date", 200);
        const builderName = p.business_name || p.display_name;
        const builderOrders = allOrders.filter(order =>
          order.builder_id === p.id || order.items?.some(item => item.builder_name === builderName)
        );
        setOrders(builderOrders);
      }
    } catch { base44.auth.redirectToLogin(); }
    setLoading(false);
  }

  // Reload one order from the server so every status, badge and date follows the
  // action that was just taken, instead of patching a few fields by hand.
  async function refreshOrder(orderId) {
    try {
      const rows = await base44.entities.Order.filter({ id: orderId });
      if (rows.length) setOrders(prev => prev.map(o => o.id === orderId ? rows[0] : o));
    } catch (err) {
      console.error('Failed to refresh order:', err);
    }
  }

  function refreshBuildUpdates(orderId) {
    setFeedVersion(v => ({ ...v, [orderId]: (v[orderId] || 0) + 1 }));
  }

  async function saveOrderDates(order, dates) {
    setUpdating(u => ({ ...u, [order.id]: true }));
    try {
      await base44.functions.invoke('updateOrderByBuilder', { order_id: order.id, updates: dates });
      setOrders(prev => prev.map(o => o.id === order.id ? { ...o, ...dates } : o));
    } catch (err) {
      console.error('Failed to save order data:', err);
      alert('Failed to save: ' + (err?.message || 'Unknown error'));
    } finally {
      setUpdating(u => ({ ...u, [order.id]: false }));
    }
  }

  function toggleExpand(id) {
    setExpanded(e => ({ ...e, [id]: !e[id] }));
  }

  if (loading) return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-4">
      {Array(3).fill(0).map((_, i) => <div key={i} className="h-24 bg-stone-200 rounded-2xl animate-pulse" />)}
    </div>
  );

  const builderName = profile?.business_name || profile?.display_name;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex items-center gap-3 mb-6">
        <Link to={createPageUrl("Dashboard")} className="text-stone-400 hover:text-indigo-600"><ChevronLeft className="w-5 h-5" /></Link>
        <h1 className="text-2xl font-bold" style={{ color: "#1B2B4B" }}>Order Fulfillment</h1>
        <span className="ml-auto text-sm text-stone-400">{orders.length} order{orders.length !== 1 ? "s" : ""}</span>
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-20">
          <ShoppingBag className="w-16 h-16 text-stone-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-stone-600 mb-2">No orders yet</h3>
          <p className="text-stone-400 text-sm">Orders from customers will appear here once they purchase your listings.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map(order => {
            const orderItems = order.items || [];
            const myItems = order.builder_id === profile?.id
              ? orderItems
              : orderItems.filter(item => item.builder_name === builderName);
            const myTotal = myItems.reduce((sum, item) => sum + (itemPrice(item) || 0) * (item.quantity || 1), 0);
            const isExpanded = expanded[order.id];

            return (
              <div key={order.id} className="bg-white border border-stone-200 rounded-2xl overflow-hidden">
                {/* Header Row */}
                <div
                  className="flex items-start justify-between p-5 cursor-pointer hover:bg-stone-50 transition-colors"
                  onClick={() => toggleExpand(order.id)}
                >
                  <div>
                    <p className="text-xs text-stone-400 mb-0.5">Order #{order.id.slice(-8).toUpperCase()}</p>
                    <p className="text-sm text-stone-500">{order.created_date ? format(utcToLocalDate(order.created_date), "MMM d, yyyy") : ""}</p>
                    {order.buyer_email && <p className="text-xs text-stone-400 mt-0.5">{order.buyer_name || order.buyer_email}</p>}
                    {order.order_type === "custom" && (
                      <span className="inline-block mt-1 text-xs px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-600 font-medium">Custom Build</span>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <FulfillmentStatusBadge status={
                        ["tracking_submitted", "shipment_verified"].includes(order.current_status)
                          ? order.current_status
                          : (order.fulfillment_status || "order_received")
                      } />
                      <p className="font-bold mt-1" style={{ color: "#A0692A" }}>${myTotal.toLocaleString()}</p>
                    </div>
                    {isExpanded ? <ChevronUp className="w-4 h-4 text-stone-400" /> : <ChevronDown className="w-4 h-4 text-stone-400" />}
                  </div>
                </div>

                {/* Expanded Detail */}
                {isExpanded && (
                  <div className="border-t border-stone-100 px-5 pb-5 pt-4 space-y-5">

                    {/* Progress Tracker */}
                    <OrderProgressTracker order={order} />

                    {/* Items */}
                    <div className="space-y-2">
                      {myItems.map((item, i) => (
                        <div key={i} className="flex items-center gap-3 text-sm">
                          {item.product_image && <img src={item.product_image} className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />}
                          <span className="text-stone-700 flex-1">{item.product_name}</span>
                          <span className="text-stone-400">{formatItemPrice(item)}</span>
                        </div>
                      ))}
                    </div>

                    {/* Issue / Dispute alert for builder */}
                    {["issue_review", "dispute_review"].includes(order.current_status) && (
                      <div className="flex items-start gap-3 p-3 rounded-lg bg-red-50 border border-red-200">
                        <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="text-xs font-semibold text-red-800">
                            {order.current_status === "dispute_review" ? "Dispute / Chargeback Under Review" : "Buyer Issue Under Review"}
                          </p>
                          <p className="text-xs text-red-700 mt-0.5">
                            This order has an open issue case. Your payout may be on hold pending admin review. You will be contacted if further information is needed.
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Refund alert */}
                    {["refunded", "partially_refunded"].includes(order.current_status) && (
                      <div className="flex items-start gap-3 p-3 rounded-lg bg-stone-50 border border-stone-200">
                        <AlertCircle className="w-4 h-4 text-stone-400 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="text-xs font-semibold text-stone-600">
                            {order.current_status === "refunded" ? "Order Refunded" : "Partial Refund Issued"}
                          </p>
                          {order.refund_amount > 0 && (
                            <p className="text-xs text-stone-500 mt-0.5">Refund amount: ${order.refund_amount.toFixed(2)}</p>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Final payment pending banner */}
                    {order.order_type === "custom" && order.payment_stage === "awaiting_final_payment" && (
                      <div className="flex items-start gap-3 p-3 rounded-lg bg-wine-50 border border-wine-200">
                        <AlertCircle className="w-4 h-4 text-wine-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="text-xs font-semibold text-wine-800">Awaiting final payment from buyer</p>
                          <p className="text-xs text-wine-700 mt-0.5">You will be notified when payment is received. Shipping statuses are locked until then.</p>
                        </div>
                      </div>
                    )}
                    {order.order_type === "custom" && order.final_payment_paid && (
                      <div className="flex items-center gap-2 p-3 rounded-lg bg-green-50 border border-green-200">
                        <CheckCircle2 className="w-4 h-4 text-green-600 flex-shrink-0" />
                        <p className="text-xs font-semibold text-green-800">Final payment received - you may now prepare for shipment.</p>
                      </div>
                    )}

                    {/* Fulfillment status is advanced by the build and shipping controls below */}

                    {/* Custom Build Dates */}
                    {order.order_type === "custom" && (
                      <CustomBuildDates order={order} onSave={(dates) => saveOrderDates(order, dates)} saving={updating[order.id]} />
                    )}

                    {/* Ship To + Tracking */}
                    <ShipToBlock order={order} />
                    <OrderTrackingManagement
                      order={order}
                      onTrackingUpdated={() => refreshOrder(order.id)}
                      saving={updating[order.id]}
                    />

                    {/* Notes */}
                    <div className="space-y-4">
                      <BuilderNotesEditor
                        order={order}
                        field="builder_notes"
                        label="Note to Buyer"
                        hint="Shown to the buyer on their order page."
                        placeholder="A message the buyer will see with this order..."
                        onSave={(notes) => saveOrderDates(order, { builder_notes: notes })}
                        saving={updating[order.id]}
                      />
                      <BuilderNotesEditor
                        order={order}
                        field="builder_internal_notes"
                        label="Internal Notes"
                        hint="Private. Never shown to the buyer, in emails, or in the purchase agreement."
                        placeholder="Notes visible only to you..."
                        onSave={(notes) => saveOrderDates(order, { builder_internal_notes: notes })}
                        saving={updating[order.id]}
                      />
                    </div>



                    {/* Payout breakdown - stock builds */}
                    {order.order_type === "stock" && order.current_status !== "pending_payment" && (
                      <PayoutBreakdown order={order} showAdminDetail={false} />
                    )}

                    {/* Custom build controls - mark in progress, mark complete */}
                    {order.order_type === "custom" && (
                      <BuilderCustomOrderControls
                        order={order}
                        onOrderUpdated={() => refreshOrder(order.id)}
                      />
                    )}

                    {/* Build Updates - custom builds only */}
                    {order.order_type === "custom" && (
                      <div>
                        <label className="text-xs font-semibold uppercase tracking-wider text-stone-400 block mb-3">Build Updates</label>
                        <div className="space-y-4">
                          <BuildUpdateComposer order={order} profile={profile} onUpdatePosted={() => { refreshBuildUpdates(order.id); refreshOrder(order.id); }} />
                          <BuildUpdatesFeed orderId={order.id} refreshKey={feedVersion[order.id] || 0} />
                        </div>
                      </div>
                    )}

                    {/* Purchase Agreement */}
                    <PurchaseAgreementButton orderId={order.id} userRole="builder" />

                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function CustomBuildDates({ order, onSave, saving }) {
  const [buildStart, setBuildStart] = useState(order.build_start_date || "");
  const [estComplete, setEstComplete] = useState(order.estimated_build_completion_date || "");
  const [saved, setSaved] = useState(false);

  async function handleSave() {
    await onSave({ build_start_date: buildStart, estimated_build_completion_date: estComplete });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <div>
      <label className="text-xs font-semibold uppercase tracking-wider text-stone-400 block mb-2">Build Schedule</label>
      <div className="flex flex-wrap gap-4 items-end">
        <div>
          <label className="text-xs text-stone-500 mb-1 block">Anticipated Start Date</label>
          <input type="date" value={buildStart} onChange={e => setBuildStart(e.target.value)}
            className="border border-stone-200 rounded-lg px-3 py-2 text-sm text-stone-700 focus:outline-none focus:border-indigo-400" />
        </div>
        <div>
          <label className="text-xs text-stone-500 mb-1 block">Est. Completion Date</label>
          <input type="date" value={estComplete} onChange={e => setEstComplete(e.target.value)}
            className="border border-stone-200 rounded-lg px-3 py-2 text-sm text-stone-700 focus:outline-none focus:border-indigo-400" />
        </div>
        <button
          disabled={saving}
          onClick={handleSave}
          className="flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg text-white transition-colors"
          style={{ backgroundColor: saved ? "#16a34a" : "#1B2B4B" }}
        >
          {saved ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
          {saved ? "Saved!" : "Save Dates"}
        </button>
      </div>
    </div>
  );
}

function BuilderNotesEditor({ order, field, label, hint, placeholder, onSave, saving }) {
  const [notes, setNotes] = useState(order[field] || "");
  const [saved, setSaved] = useState(false);

  async function handleSave() {
    await onSave(notes);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <div>
      <label className="text-xs font-semibold uppercase tracking-wider text-stone-400 block mb-1">{label}</label>
      {hint && <p className="text-xs text-stone-400 mb-2">{hint}</p>}
      <div className="flex gap-3 items-end">
        <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={2} placeholder={placeholder}
          className="flex-1 border border-stone-200 rounded-lg px-3 py-2 text-sm text-stone-700 focus:outline-none focus:border-indigo-400 resize-none" />
        <button
          disabled={saving}
          onClick={handleSave}
          className="flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg text-white transition-colors"
          style={{ backgroundColor: saved ? "#16a34a" : "#1B2B4B" }}
        >
          {saved ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
          {saved ? "Saved!" : "Save"}
        </button>
      </div>
    </div>
  );
}