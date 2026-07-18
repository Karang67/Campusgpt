import React, { useState, useEffect } from "react";
import { Bell, CheckCheck, Trash2, Loader2, Info, CheckCircle, AlertTriangle, FileText } from "lucide-react";
import { notificationApi } from "../../services/api.js";
import { useNotificationStore } from "../../store/notificationStore.js";
import toast from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";

const TYPE_CONFIG = {
  document_approved: { icon: CheckCircle, color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" },
  document_rejected: { icon: AlertTriangle, color: "text-red-400 bg-red-500/10 border-red-500/20" },
  document_uploaded: { icon: FileText, color: "text-indigo-400 bg-indigo-500/10 border-indigo-500/20" },
  system: { icon: Info, color: "text-blue-400 bg-blue-500/10 border-blue-500/20" },
  default: { icon: Bell, color: "text-purple-400 bg-purple-500/10 border-purple-500/20" },
};

const MOCK_NOTIFICATIONS = [
  { _id: "1", type: "document_approved", title: "Document Approved", message: "Your uploaded notes 'OS Unit 3' have been approved by HOD.", read: false, createdAt: new Date(Date.now() - 1000 * 60 * 20).toISOString() },
  { _id: "2", type: "document_uploaded", title: "New Document Available", message: "Prof. Meera Nair uploaded 'Data Structures Lab Manual' for your department.", read: false, createdAt: new Date(Date.now() - 1000 * 60 * 90).toISOString() },
  { _id: "3", type: "system", title: "Study Plan Generated", message: "Your AI study plan for OS finals has been created successfully.", read: true, createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString() },
  { _id: "4", type: "document_rejected", title: "Document Needs Revision", message: "Your uploaded circular was rejected. Reason: Missing department seal.", read: true, createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString() },
  { _id: "5", type: "default", title: "Placement Drive Alert", message: "TCS is conducting a campus drive next Friday. Eligibility: 60%+ aggregate.", read: true, createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString() },
];

export default function NotificationCenter() {
  const [notifications, setNotifications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState("all"); // all | unread
  const { fetchNotifications } = useNotificationStore();

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    try {
      const res = await notificationApi.getAll();
      setNotifications(res.data.data?.notifications || []);
    } catch {
      setNotifications([]);
    } finally {
      setIsLoading(false);
    }
  };

  const markRead = async (id) => {
    try {
      await notificationApi.markRead(id);
      setNotifications((prev) => prev.map((n) => n._id === id ? { ...n, read: true } : n));
    } catch {
      toast.error("Failed to mark as read");
    }
  };

  const markAllRead = async () => {
    try {
      await notificationApi.markAllRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      toast.success("All marked as read");
    } catch {
      toast.error("Failed");
    }
  };

  const deleteNotif = async (id) => {
    try {
      await notificationApi.delete(id);
      setNotifications((prev) => prev.filter((n) => n._id !== id));
    } catch {
      toast.error("Failed to delete");
    }
  };

  const unreadCount = notifications.filter((n) => !n.read).length;
  const filtered = filter === "unread" ? notifications.filter((n) => !n.read) : notifications;

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight flex items-center gap-3">
            <Bell className="h-8 w-8 text-purple-400" />
            Notifications
            {unreadCount > 0 && (
              <span className="px-2 py-0.5 bg-indigo-600 text-white text-xs font-bold rounded-full">{unreadCount}</span>
            )}
          </h2>
          <p className="text-gray-400 mt-1">Stay updated with document approvals and system alerts</p>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={markAllRead}
            className="flex items-center gap-2 text-sm text-indigo-400 hover:text-indigo-300 transition"
          >
            <CheckCheck className="h-4 w-4" /> Mark All Read
          </button>
        )}
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 border-b border-white/5 pb-1">
        {["all", "unread"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 text-sm font-medium rounded-t-lg transition capitalize ${
              filter === f ? "text-indigo-400 border-b-2 border-indigo-500" : "text-gray-400 hover:text-white"
            }`}
          >
            {f} {f === "unread" && unreadCount > 0 && `(${unreadCount})`}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 text-purple-400 animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 bg-[#0f0f1a] border border-white/5 rounded-2xl">
          <Bell className="h-12 w-12 text-gray-600 mx-auto mb-3" />
          <p className="text-gray-400">{filter === "unread" ? "No unread notifications" : "No notifications yet"}</p>
        </div>
      ) : (
        <div className="space-y-2">
          <AnimatePresence>
            {filtered.map((notif) => {
              const cfg = TYPE_CONFIG[notif.type] || TYPE_CONFIG.default;
              const Icon = cfg.icon;
              return (
                <motion.div
                  key={notif._id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className={`group flex items-start gap-4 p-4 rounded-2xl border transition cursor-pointer ${
                    notif.read ? "bg-white/[0.01] border-white/5" : "bg-indigo-500/[0.03] border-indigo-500/15"
                  }`}
                  onClick={() => !notif.read && markRead(notif._id)}
                >
                  <div className={`h-9 w-9 rounded-xl border flex items-center justify-center shrink-0 ${cfg.color}`}>
                    <Icon className="h-4.5 w-4.5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className={`text-sm font-semibold ${notif.read ? "text-gray-300" : "text-white"}`}>{notif.title}</p>
                      {!notif.read && <div className="h-2 w-2 rounded-full bg-indigo-500 shrink-0" />}
                    </div>
                    <p className="text-xs text-gray-400 mt-0.5 leading-relaxed">{notif.message}</p>
                    <p className="text-[10px] text-gray-600 mt-1">
                      {new Date(notif.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                    </p>
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); deleteNotif(notif._id); }}
                    className="opacity-0 group-hover:opacity-100 p-1.5 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
