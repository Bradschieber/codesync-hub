import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { MessageSquare, Mail, Trash, ChevronLeft, Send } from "lucide-react";
import { toLocalTime } from "@/lib/dates";

export default function Messages() {
  const [messages, setMessages] = useState([]);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [replyBody, setReplyBody] = useState("");
  const [sendingReply, setSendingReply] = useState(false);
  const [replySent, setReplySent] = useState(false);
  const [replyError, setReplyError] = useState(null);

  useEffect(() => { loadMessages(); }, []);

  async function loadMessages() {
    try {
      const u = await base44.auth.me();
      setUser(u);
      const profiles = await base44.entities.UserProfile.filter({ user_id: u.id });
      // Match messages addressed by User.id (always present) and, when the user
      // has a profile, by UserProfile.id. Builder replies to custom-build requests
      // address the buyer by User.id, so users without a profile still see them.
      const recipientIds = [u.id];
      if (profiles.length > 0 && profiles[0].id) recipientIds.push(profiles[0].id);
      const fetched = await Promise.all(
        recipientIds.map(rid => base44.entities.Message.filter({ recipient_id: rid }, "-created_date"))
      );
      const seen = new Set();
      const merged = [];
      fetched.flat().forEach(m => { if (!seen.has(m.id)) { seen.add(m.id); merged.push(m); } });
      merged.sort((a, b) => new Date(b.created_date) - new Date(a.created_date));
      setMessages(merged);
    } catch {
      base44.auth.redirectToLogin();
    }
    setLoading(false);
  }

  async function handleMessageClick(message) {
    setSelectedMessage(message);
    setReplyBody("");
    setReplySent(false);
    setReplyError(null);
    if (!message.is_read) {
      await base44.entities.Message.update(message.id, { is_read: true });
      setMessages(prev => prev.map(m => m.id === message.id ? { ...m, is_read: true } : m));
    }
  }

  async function handleDelete(id) {
    if (window.confirm("Delete this message?")) {
      await base44.entities.Message.delete(id);
      setMessages(prev => prev.filter(m => m.id !== id));
      setSelectedMessage(null);
    }
  }

  async function handleReply() {
    if (!replyBody.trim() || !selectedMessage || !user) return;
    setSendingReply(true);
    setReplyError(null);
    try {
      // Resolve the builder's User.id so the "Notify Builder on New Message"
      // automation emails them and the reply lands in their inbox.
      let recipientId = selectedMessage.sender_id;
      try {
        const builderProfile = await base44.entities.UserProfile.get(selectedMessage.sender_id);
        if (builderProfile?.user_id) recipientId = builderProfile.user_id;
      } catch { /* sender_id may already be a user id */ }

      await base44.entities.Message.create({
        sender_id: user.id,
        sender_name: user.full_name || user.email,
        recipient_id: recipientId,
        recipient_name: selectedMessage.sender_name,
        subject: (selectedMessage.subject || "").startsWith("Re:") ? selectedMessage.subject : `Re: ${selectedMessage.subject || ""}`,
        body: replyBody.trim(),
        thread_id: selectedMessage.thread_id,
        thread_type: selectedMessage.thread_type || "general",
        linked_request_id: selectedMessage.linked_request_id,
      });

      setReplyBody("");
      setReplySent(true);
      setTimeout(() => setReplySent(false), 4000);
    } catch (e) {
      setReplyError(e?.message || "Failed to send reply");
    }
    setSendingReply(false);
  }

  if (loading) return (
    <div className="flex items-center justify-center min-h-[50vh]">
      <div className="animate-spin w-8 h-8 border-4 border-wine-500 border-t-transparent rounded-full" />
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex items-center gap-3 mb-8">
        <Link to={createPageUrl("Account")} className="text-stone-400 hover:text-wine-600"><ChevronLeft className="w-5 h-5" /></Link>
        <h1 className="text-3xl font-bold text-stone-800 flex items-center gap-3">
          <MessageSquare className="w-8 h-8 text-wine-600" /> My Messages
        </h1>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Message List */}
        <div className="md:col-span-1 bg-white rounded-2xl border border-stone-200 p-4">
          <h2 className="font-bold text-stone-800 mb-4">Inbox ({messages.filter(m => !m.is_read).length} unread)</h2>
          {messages.length === 0 ? (
            <p className="text-stone-400 text-sm text-center py-6">No messages yet.</p>
          ) : (
            <div className="space-y-2">
              {messages.map(msg => (
                <div
                  key={msg.id}
                  onClick={() => handleMessageClick(msg)}
                  className={`flex items-start gap-3 p-3 rounded-xl cursor-pointer transition-colors ${
                    selectedMessage?.id === msg.id ? "bg-wine-100 border border-wine-200" : "bg-stone-50 hover:bg-stone-100"
                  }`}
                >
                  <Mail className={`w-5 h-5 flex-shrink-0 mt-0.5 ${msg.is_read ? "text-stone-400" : "text-wine-600"}`} />
                  <div className="flex-grow min-w-0">
                    <p className={`font-medium text-sm truncate ${msg.is_read ? "text-stone-600" : "text-stone-800"}`}>
                      {msg.subject || "No Subject"}
                    </p>
                    <p className="text-xs text-stone-500 truncate">{msg.sender_name}</p>
                    <p className="text-xs text-stone-400 mt-0.5">{toLocalTime(msg.created_date).fromNow()}</p>
                  </div>
                  {!msg.is_read && <span className="w-2 h-2 bg-wine-500 rounded-full flex-shrink-0 mt-1.5" />}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Message Detail */}
        <div className="md:col-span-2 bg-white rounded-2xl border border-stone-200 p-6">
          {selectedMessage ? (
            <div>
              <div className="flex items-start justify-between mb-4 pb-4 border-b border-stone-200">
                <div>
                  <h2 className="text-xl font-bold text-stone-800">{selectedMessage.subject || "No Subject"}</h2>
                  <p className="text-stone-500 text-sm mt-1">From: <span className="font-medium">{selectedMessage.sender_name}</span></p>
                  <p className="text-stone-400 text-xs mt-0.5">{toLocalTime(selectedMessage.created_date).format("MMM D, YYYY h:mm A")}</p>
                </div>
                <button
                  onClick={() => handleDelete(selectedMessage.id)}
                  className="p-2 rounded-full hover:bg-red-50 text-red-400 hover:text-red-600 transition-colors"
                >
                  <Trash className="w-4 h-4" />
                </button>
              </div>
              <p className="text-stone-700 leading-relaxed">{selectedMessage.body}</p>

              <div className="mt-6 pt-5 border-t border-stone-200">
                {replySent && (
                  <p className="text-sm text-green-600 mb-2">✓ Your reply was sent to {selectedMessage.sender_name}.</p>
                )}
                {replyError && (
                  <p className="text-sm text-red-600 mb-2">{replyError}</p>
                )}
                <textarea
                  value={replyBody}
                  onChange={e => setReplyBody(e.target.value)}
                  rows={3}
                  placeholder="Write a reply…"
                  className="w-full border border-stone-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-wine-400 resize-none"
                />
                <div className="flex justify-end mt-2">
                  <button
                    onClick={handleReply}
                    disabled={sendingReply || !replyBody.trim()}
                    className="flex items-center gap-1.5 text-sm font-semibold text-white px-4 py-2 rounded-lg disabled:opacity-50 transition-colors"
                    style={{ backgroundColor: "#9B1B30" }}
                    onMouseEnter={e => { if (!sendingReply && replyBody.trim()) e.currentTarget.style.backgroundColor = "#7A1526"; }}
                    onMouseLeave={e => { e.currentTarget.style.backgroundColor = "#9B1B30"; }}
                  >
                    <Send className="w-4 h-4" />
                    {sendingReply ? "Sending…" : "Send Reply"}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full min-h-[300px] text-stone-400">
              <Mail className="w-16 h-16 mb-4" />
              <p className="text-lg font-medium">Select a message to read</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}