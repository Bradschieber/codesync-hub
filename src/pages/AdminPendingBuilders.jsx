import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { utcToLocalDate } from "@/lib/dates";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Search, ShieldCheck, MapPin, CheckCircle, ArrowLeft, Clock, AlertTriangle } from "lucide-react";
import { adminChecklistSummary } from "@/lib/checklist";

const NAVY = "#2F3E55";

export default function AdminPendingBuilders() {
  const [user, setUser] = useState(null);
  const [builders, setBuilders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [updating, setUpdating] = useState(null);
  const [confirming, setConfirming] = useState(null);
  const [refCounts, setRefCounts] = useState({});

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    try {
      const u = await base44.auth.me();
      setUser(u);
      if (u.role !== "admin") { setLoading(false); return; }
      const data = await base44.entities.UserProfile.filter({ is_seller: true }, "-created_date", 200);
      const pending = data.filter(b => !b.is_approved);
      setBuilders(pending);
      const ids = pending.map(b => b.id);
      if (ids.length > 0) {
        const refs = await base44.entities.BuilderReference.filter({ builder_id: { $in: ids } });
        const counts = {};
        refs.forEach(r => { counts[r.builder_id] = (counts[r.builder_id] || 0) + 1; });
        setRefCounts(counts);
      }
    } catch {
      base44.auth.redirectToLogin();
    }
    setLoading(false);
  }

  async function approveBuilder(builder) {
    setUpdating(builder.id);
    setConfirming(null);
    try {
      await base44.functions.invoke("approveBuilder", { builder_profile_id: builder.id });
    } catch (err) {
      alert("Failed to approve builder: " + (err.message || "Unknown error"));
    }
    setBuilders(prev => prev.filter(b => b.id !== builder.id));
    setUpdating(null);
  }

  const filtered = builders.filter(b =>
    !search ||
    b.business_name?.toLowerCase().includes(search.toLowerCase()) ||
    b.display_name?.toLowerCase().includes(search.toLowerCase()) ||
    b.location?.toLowerCase().includes(search.toLowerCase()) ||
    b.email?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="animate-spin w-8 h-8 border-4 border-t-transparent rounded-full" style={{ borderColor: NAVY, borderTopColor: "transparent" }} />
    </div>
  );

  if (user?.role !== "admin") return (
    <div className="max-w-xl mx-auto px-4 py-24 text-center">
      <ShieldCheck className="w-12 h-12 mx-auto mb-4" style={{ color: "#CCCCCC" }} />
      <h2 className="text-xl font-bold mb-2">Admin Access Required</h2>
    </div>
  );

  return (
    <div style={{ backgroundColor: "#FAF9F7", minHeight: "100vh" }}>
      <div style={{ background: "linear-gradient(180deg, #F4F7FB 0%, #FFFFFF 100%)" }} className="pt-14 pb-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link to={createPageUrl("AdminDashboard")} className="inline-flex items-center gap-1.5 text-sm mb-4 hover:opacity-70" style={{ color: NAVY }}>
            <ArrowLeft className="w-4 h-4" /> Admin Dashboard
          </Link>
          <div className="flex items-center gap-3 mb-2">
            <Clock className="w-6 h-6" style={{ color: "#9B1B30" }} />
            <h1 className="text-3xl font-bold tracking-tight" style={{ color: "#1A1A1A" }}>Pending Builder Approvals</h1>
          </div>
          <p className="text-sm mt-1" style={{ color: "#5A5A5A" }}>
            {builders.length} builder{builders.length !== 1 ? "s" : ""} waiting for approval. Review their profile before approving their storefront.
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search */}
        <div className="relative max-w-sm mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "#9A9A9A" }} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name, email, or location..."
            className="w-full pl-9 pr-4 py-2.5 border text-sm focus:outline-none bg-white"
            style={{ borderColor: "#DEDBD6" }}
          />
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-24 bg-white border" style={{ borderColor: "#E0DDD8" }}>
            <CheckCircle className="w-12 h-12 mx-auto mb-4" style={{ color: "#27AE60" }} strokeWidth={1.5} />
            <h3 className="font-bold text-base mb-1" style={{ color: "#1A1A1A" }}>All caught up!</h3>
            <p className="text-sm" style={{ color: "#9A9A9A" }}>No builders are pending approval.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map(b => (
              <div key={b.id} className="bg-white border p-6" style={{ borderColor: "#E0DDD8", borderLeftWidth: 4, borderLeftColor: "#9B1B30" }}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-start gap-4">
                      {b.avatar_url ? (
                        <img src={b.avatar_url} className="w-12 h-12 object-cover flex-shrink-0" style={{ borderRadius: 2 }} />
                      ) : (
                        <div className="w-12 h-12 flex-shrink-0 flex items-center justify-center" style={{ backgroundColor: "#EEF1F7" }}>
                          <span className="text-lg font-bold" style={{ color: NAVY }}>{(b.business_name || b.display_name || "?")[0].toUpperCase()}</span>
                        </div>
                      )}
                      <div>
                        <h3 className="font-bold text-base" style={{ color: "#1A1A1A" }}>{b.business_name || b.display_name}</h3>
                        <p className="text-xs mt-0.5" style={{ color: "#7A7A7A" }}>{b.email}</p>
                        {b.location && (
                          <p className="text-xs flex items-center gap-1 mt-1" style={{ color: "#9A9A9A" }}>
                            <MapPin className="w-3 h-3" />{b.location}
                          </p>
                        )}
                        {b.bio && <p className="text-sm mt-2 leading-relaxed line-clamp-2" style={{ color: "#5A5A5A" }}>{b.bio}</p>}
                        <div className="flex items-center gap-4 mt-2 text-xs" style={{ color: "#9A9A9A" }}>
                          {b.years_experience > 0 && <span>{b.years_experience} yrs experience</span>}
                          {b.specialties?.length > 0 && <span>{b.specialties.join(", ")}</span>}
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 mt-3">
                          {adminChecklistSummary(b, refCounts[b.id] || 0).map(({ label, done }) => (
                            <span
                              key={label}
                              className="inline-flex items-center gap-1 text-xs font-medium px-2 py-1 border"
                              style={{
                                borderColor: done ? "#C0DEC8" : "#E3E0D8",
                                backgroundColor: done ? "#F4FBF6" : "#FAFAF8",
                                color: done ? "#3A6A4A" : "#9A9A9A",
                              }}
                            >
                              {done
                                ? <CheckCircle className="w-3 h-3" />
                                : <span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: "#D8D4CC" }} />
                              }
                              {label}
                            </span>
                          ))}
                          {b.sms_welcome_failed_at && (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-1" style={{ backgroundColor: "#FDECEC", color: "#B00020" }}>
                              <AlertTriangle className="w-3 h-3" /> SMS welcome failed
                            </span>
                          )}
                        </div>
                        <p className="text-xs mt-1" style={{ color: "#BBBBBB" }}>
                          Applied {utcToLocalDate(b.created_date).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <Link
                      to={createPageUrl("BuilderProfile?id=" + b.id)}
                      className="text-xs font-semibold px-4 py-2 border transition-colors"
                      style={{ borderColor: NAVY, color: NAVY }}
                    >
                      View Profile
                    </Link>
                    <button
                      onClick={() => setConfirming(b)}
                      disabled={updating === b.id}
                      className="flex items-center gap-1.5 text-xs font-semibold px-5 py-2 text-white transition-colors"
                      style={{ backgroundColor: updating === b.id ? "#AAAAAA" : "#27AE60" }}
                    >
                      <CheckCircle className="w-3.5 h-3.5" />
                      {updating === b.id ? "Approving..." : "Approve"}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Approve Confirmation Dialog */}
      {confirming && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setConfirming(null)} />
          <div className="relative bg-white w-full max-w-md shadow-2xl rounded-xl p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0" style={{ backgroundColor: "#F9E5E8" }}>
                <ShieldCheck className="w-5 h-5" style={{ color: "#9B1B30" }} />
              </div>
              <h3 className="font-bold text-base" style={{ color: "#1A1A1A" }}>Approve storefront?</h3>
            </div>
            <p className="text-sm leading-relaxed mb-6" style={{ color: "#5A5A5A" }}>
              Approve <span className="font-semibold" style={{ color: "#1A1A1A" }}>{confirming.business_name || confirming.display_name}</span>'s storefront? This will make it live on the public site immediately.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setConfirming(null)}
                className="flex-1 border py-2.5 text-sm font-medium transition-colors"
                style={{ borderColor: "#DEDBD6", color: "#5A5A5A" }}
              >
                Cancel
              </button>
              <button
                onClick={() => approveBuilder(confirming)}
                disabled={updating === confirming.id}
                className="flex-1 py-2.5 text-sm font-semibold text-white rounded-lg transition-colors"
                style={{ backgroundColor: updating === confirming.id ? "#AAAAAA" : "#27AE60" }}
              >
                {updating === confirming.id ? "Approving..." : "Yes, Approve"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}