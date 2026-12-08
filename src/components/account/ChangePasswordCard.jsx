import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { KeyRound, Mail, CheckCircle2 } from "lucide-react";

const NAVY = "#1B2B4B";
const inputCls = "w-full border px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-300";
const inputStyle = { borderColor: "#DEDBD6", backgroundColor: "#FFFFFF", color: "#1A1A1A" };

// Shown only when the account has no app password (for example a Google sign-in).
function GoogleNotice({ email, onSend, sent }) {
  return (
    <div className="p-6 border" style={{ borderColor: "#E0DDD8", backgroundColor: "#FFFFFF" }}>
      <h2 className="font-bold mb-1" style={{ color: "#1A1A1A" }}>You sign in with Google</h2>
      <p className="text-sm mb-6" style={{ color: "#7A7A7A" }}>
        This account has no password to change. You sign in with Google using {email}.
      </p>
      <button
        type="button"
        onClick={onSend}
        className="flex items-center gap-2 px-5 py-2.5 text-sm font-semibold border transition-colors hover:bg-gray-50"
        style={{ borderColor: NAVY, color: NAVY }}
      >
        <Mail className="w-4 h-4" /> {sent ? "Reset link sent" : "Email me a reset link"}
      </button>
      <p className="text-xs mt-3" style={{ color: "#9A9A9A" }}>
        A reset link lets you set an app password if you ever want to sign in without Google.
      </p>
    </div>
  );
}

export default function ChangePasswordCard({ user }) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [noPassword, setNoPassword] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  async function sendResetLink() {
    setError("");
    try {
      await base44.auth.resetPasswordRequest(user.email);
      setResetSent(true);
    } catch {
      setError("We couldn't send the reset email. Please try again.");
    }
  }

  async function handleSubmit() {
    setError("");
    setDone(false);
    if (!currentPassword || !newPassword) {
      setError("Enter your current password and a new one.");
      return;
    }
    if (newPassword.length < 8) {
      setError("Your new password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("The new passwords don't match.");
      return;
    }
    setSaving(true);
    try {
      await base44.auth.changePassword({ userId: user.id, currentPassword, newPassword });
      setDone(true);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (e) {
      const message = e?.response?.data?.error || e?.response?.data?.message || e?.message || "";
      // Accounts created through Google have no password to verify against.
      if (/no password|not set|without a password|google|provider|sso/i.test(message)) setNoPassword(true);
      else setError(message || "We couldn't change your password. Please try again.");
    }
    setSaving(false);
  }

  if (noPassword) return <GoogleNotice email={user?.email} onSend={sendResetLink} sent={resetSent} />;

  return (
    <div className="p-6 border" style={{ borderColor: "#E0DDD8", backgroundColor: "#FFFFFF" }}>
      <div className="flex items-center gap-2 mb-2">
        <KeyRound className="w-5 h-5" style={{ color: NAVY }} />
        <h2 className="font-bold" style={{ color: "#1A1A1A" }}>Change Password</h2>
      </div>
      <p className="text-sm mb-6" style={{ color: "#7A7A7A" }}>
        Enter your current password to set a new one. If you sign in with Google, you have no password to change.
      </p>

      <div className="grid sm:grid-cols-2 gap-4 mb-6">
        <div className="sm:col-span-2">
          <label className="block text-xs font-medium mb-1" style={{ color: "#6B6B6B" }}>Current Password</label>
          <input type="password" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} className={inputCls} style={inputStyle} autoComplete="current-password" />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1" style={{ color: "#6B6B6B" }}>New Password</label>
          <input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} className={inputCls} style={inputStyle} autoComplete="new-password" />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1" style={{ color: "#6B6B6B" }}>Confirm New Password</label>
          <input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} className={inputCls} style={inputStyle} autoComplete="new-password" />
        </div>
      </div>

      {error && (
        <p className="text-sm mb-4 p-3" style={{ backgroundColor: "#FEF2F2", color: "#DC2626", border: "1px solid #FECACA" }}>{error}</p>
      )}

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="button"
          onClick={handleSubmit}
          disabled={saving}
          className="flex items-center gap-2 font-semibold px-8 py-3 text-sm text-white transition-colors"
          style={{ backgroundColor: done ? "#27AE60" : NAVY, opacity: saving ? 0.7 : 1 }}
        >
          {done ? <CheckCircle2 className="w-4 h-4" /> : <KeyRound className="w-4 h-4" />}
          {saving ? "Saving..." : done ? "Password updated" : "Update Password"}
        </button>
        <button type="button" onClick={sendResetLink} className="text-sm font-medium hover:underline" style={{ color: NAVY }}>
          {resetSent ? "Reset link sent to your email" : "Forgot it? Email me a reset link"}
        </button>
      </div>
    </div>
  );
}