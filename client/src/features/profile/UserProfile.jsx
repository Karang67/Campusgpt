import React, { useState } from "react";
import { User, Mail, Phone, GraduationCap, Edit2, Save, X, Loader2, Camera } from "lucide-react";
import { useAuthStore } from "../../store/authStore.js";
import api from "../../lib/axios.js";
import toast from "react-hot-toast";

const ROLE_LABELS = {
  student: "🎓 Student",
  faculty: "👨‍🏫 Faculty",
  hod: "🏛️ Head of Department",
  admin: "⚙️ Administrator",
  super_admin: "👑 Super Admin",
};

export default function UserProfile() {
  const { user, loadUser } = useAuthStore();
  const [editing, setEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
  });

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await api.put("/auth/me", form);
      await loadUser();
      setEditing(false);
      toast.success("Profile updated successfully!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Update failed");
    } finally {
      setIsSaving(false);
    }
  };

  const initials = user?.name?.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase() || "U";

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h2 className="text-3xl font-extrabold tracking-tight flex items-center gap-3">
          <User className="h-8 w-8 text-indigo-400" />
          My Profile
        </h2>
        <p className="text-gray-400 mt-1">Manage your account information and preferences</p>
      </div>

      {/* Avatar + Role */}
      <div className="bg-[#0f0f1a] border border-white/5 rounded-2xl p-6 flex items-center gap-6">
        <div className="relative">
          <div className="h-20 w-20 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-2xl font-extrabold text-white">
            {initials}
          </div>
          <div className="absolute -bottom-1 -right-1 h-6 w-6 bg-emerald-500 border-2 border-[#0f0f1a] rounded-full" />
        </div>
        <div>
          <h3 className="text-xl font-bold">{user?.name}</h3>
          <p className="text-sm text-indigo-400">{ROLE_LABELS[user?.role] || user?.role}</p>
          <p className="text-xs text-gray-500 mt-1">
            {user?.isEmailVerified ? "✅ Email verified" : "⚠️ Email not verified"}
            {" · "}
            Joined {user?.createdAt ? new Date(user.createdAt).toLocaleDateString("en-IN", { month: "long", year: "numeric" }) : "—"}
          </p>
        </div>
      </div>

      {/* Info card */}
      <div className="bg-[#0f0f1a] border border-white/5 rounded-2xl p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="font-bold">Account Information</h3>
          {!editing ? (
            <button
              onClick={() => { setEditing(true); setForm({ name: user?.name || "", phone: user?.phone || "" }); }}
              className="flex items-center gap-2 text-sm text-indigo-400 hover:text-indigo-300 transition"
            >
              <Edit2 className="h-4 w-4" /> Edit
            </button>
          ) : (
            <div className="flex gap-2">
              <button onClick={() => setEditing(false)} className="p-1.5 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition">
                <X className="h-4 w-4" />
              </button>
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-xs font-semibold transition"
              >
                {isSaving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                Save
              </button>
            </div>
          )}
        </div>

        <div className="space-y-4">
          {/* Name */}
          <div>
            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Full Name</label>
            {editing ? (
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                className="w-full bg-[#07070f] border border-white/10 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 transition"
              />
            ) : (
              <div className="flex items-center gap-2 text-sm">
                <User className="h-4 w-4 text-gray-400" />{user?.name || "—"}
              </div>
            )}
          </div>

          {/* Email (read-only) */}
          <div>
            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Email Address</label>
            <div className="flex items-center gap-2 text-sm text-gray-300">
              <Mail className="h-4 w-4 text-gray-400" />{user?.email || "—"}
              <span className="text-[10px] text-gray-500">(cannot be changed)</span>
            </div>
          </div>

          {/* Phone */}
          <div>
            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Phone Number</label>
            {editing ? (
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                className="w-full bg-[#07070f] border border-white/10 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 transition"
                placeholder="+91 98765 43210"
              />
            ) : (
              <div className="flex items-center gap-2 text-sm">
                <Phone className="h-4 w-4 text-gray-400" />{user?.phone || "Not set"}
              </div>
            )}
          </div>

          {/* Role & Department */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Role</label>
              <div className="flex items-center gap-2 text-sm">
                <GraduationCap className="h-4 w-4 text-gray-400" />
                <span className="capitalize">{user?.role?.replace("_", " ") || "—"}</span>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Department</label>
              <div className="text-sm text-gray-300">
                {user?.department?.name || "Not assigned"}
              </div>
            </div>
          </div>

          {(user?.rollNumber || user?.employeeId) && (
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                {user?.role === "student" ? "Roll Number" : "Employee ID"}
              </label>
              <div className="text-sm font-mono text-gray-300">
                {user?.rollNumber || user?.employeeId || "—"}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Account stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Last Login", value: user?.lastLogin ? new Date(user.lastLogin).toLocaleDateString("en-IN") : "—" },
          { label: "Account Status", value: user?.isActive ? "Active" : "Inactive" },
          { label: "Verification", value: user?.isEmailVerified ? "Verified" : "Pending" },
        ].map((s) => (
          <div key={s.label} className="bg-[#0f0f1a] border border-white/5 rounded-2xl p-4 text-center">
            <div className="text-sm font-semibold text-white">{s.value}</div>
            <div className="text-xs text-gray-500 mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
