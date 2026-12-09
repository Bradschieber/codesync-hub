import { Bell, Mail, MessageCircle } from "lucide-react";
import { normalizePhoneToE164 } from "@/lib/phone";

export default function NotificationPreferences({ form, setForm, error, note }) {
  const notifyEmail = form?.notify_email !== false;
  const notifySms = form?.notify_sms || false;
  const phone = form?.notification_phone || "";

  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <Bell className="w-4 h-4 text-gray-400" />
        <p className="text-xs font-semibold uppercase tracking-widest text-gray-500">Notification Preferences</p>
      </div>
      <p className="text-xs text-gray-400 mb-5">
        Choose how you'd like to be notified when buyers send you messages, build requests, or place orders.
      </p>
      <div className="space-y-3">
        <label className="flex items-center justify-between p-4 rounded-lg border border-gray-200 cursor-pointer hover:bg-gray-50 transition-colors">
          <div className="flex items-center gap-3">
            <Mail className="w-4 h-4 text-gray-400" />
            <div>
              <p className="font-medium text-sm text-gray-700">Email Notifications</p>
              <p className="text-xs text-gray-400">Sent to your account email address</p>
            </div>
          </div>
          <input type="checkbox" checked={notifyEmail} onChange={e => setForm(f => ({ ...f, notify_email: e.target.checked }))} className="h-4 w-4" style={{ accentColor: "#1B2B4B" }} />
        </label>
        <label className="flex items-center justify-between p-4 rounded-lg border border-gray-200 cursor-pointer hover:bg-gray-50 transition-colors">
          <div className="flex items-center gap-3">
            <MessageCircle className="w-4 h-4 text-gray-400" />
            <div>
              <p className="font-medium text-sm text-gray-700">SMS Text Notifications</p>
              <p className="text-xs text-gray-400">Receive a text on your phone</p>
            </div>
          </div>
          <input type="checkbox" checked={notifySms} onChange={e => setForm(f => ({ ...f, notify_sms: e.target.checked }))} className="h-4 w-4" style={{ accentColor: "#1B2B4B" }} />
        </label>
        {notifySms && (
          <p className="text-xs text-gray-400 leading-relaxed px-1">
            By checking this box, I agree to receive text messages from Stringed Collective about my builder application and account, including onboarding reminders. Message frequency varies, message and data rates may apply. Reply STOP to opt out at any time. Consent is not required to use Stringed Collective.
          </p>
        )}
        {notifySms && (
          <div className="px-1">
            <label className="block text-xs font-medium text-gray-600 mb-1">Phone Number for SMS</label>
            <input
              type="tel"
              value={phone}
              onChange={e => setForm(f => ({ ...f, notification_phone: e.target.value }))}
              onBlur={e => setForm(f => ({ ...f, notification_phone: normalizePhoneToE164(e.target.value) }))}
              placeholder="(555) 555-0123"
              className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-300"
              style={{ borderColor: error ? "#B00020" : "#E5E7EB" }}
            />
            <p className="text-xs text-gray-400 mt-1">Mobile number for texts.</p>
            {error && <p className="text-xs mt-1" style={{ color: "#B00020" }}>{error}</p>}
            {note && (
              <p className="text-xs mt-2 leading-relaxed px-3 py-2" style={{ color: "#4A5A6A", backgroundColor: "#F2F5FA" }}>
                {note}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}