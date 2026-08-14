import React, { useState, useEffect } from "react";
import {
  Users, Search, Plus, Edit2, Trash2, Shield, RefreshCw,
  ChevronDown, X, Check, AlertCircle, User, Mail,
  GraduationCap, Building2, Lock, Unlock, ChevronLeft, ChevronRight,
  Filter, Download, UserCheck, UserX,
} from "lucide-react";
import api from "../../lib/axios.js";
import toast from "react-hot-toast";

const ROLES = ["student", "faculty", "hod", "admin", "super_admin"];

const ROLE_CONFIG = {
  student: { label: "Student", color: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20" },
  faculty: { label: "Faculty", color: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" },
  hod: { label: "HOD", color: "bg-blue-500/10 text-blue-400 border-blue-500/20" },
  admin: { label: "Admin", color: "bg-orange-500/10 text-orange-400 border-orange-500/20" },
  super_admin: { label: "Super Admin", color: "bg-pink-500/10 text-pink-400 border-pink-500/20" },
};

function UserModal({ user, onClose, onSave }) {
  const [form, setForm] = useState(user || { name: "", email: "", password: "password123", role: "faculty", department: "Computer Science", isActive: true });
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e?.preventDefault();
    if (!form.name || !form.email) {
      toast.error("Name and Email are required");
      return;
    }
    setSaving(true);
    try {
      await onSave(form);
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || "Failed to save user");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-[#0f0f1a] border border-white/10 rounded-2xl w-full max-w-lg shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/5">
          <h3 className="font-bold text-lg">{user ? "Edit User" : "Create User / Faculty / HOD"}</h3>
          <button onClick={onClose} className="p-1.5 hover:bg-white/5 rounded-lg text-gray-400 hover:text-white transition">
            <X className="h-5 w-5" />
          </button>
        </div>
        <form onSubmit={handleSave} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Full Name *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full bg-[#07070f] border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500 transition"
                placeholder="Dr. Alan Turing"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Email *</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full bg-[#07070f] border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500 transition"
                placeholder="user@campus.edu"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Role *</label>
              <select
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="w-full bg-[#07070f] border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500 transition"
              >
                {ROLES.map((r) => <option key={r} value={r}>{ROLE_CONFIG[r]?.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Department</label>
              <select
                value={typeof form.department === "object" ? form.department?.name : form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                className="w-full bg-[#07070f] border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500 transition"
              >
                <option value="Computer Science">Computer Science (CS)</option>
                <option value="Electrical Engineering">Electrical Engineering (EE)</option>
                <option value="Mechanical Engineering">Mechanical Engineering (ME)</option>
                <option value="Business Administration">Business Administration (MBA)</option>
              </select>
            </div>
          </div>
          {!user && (
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Temporary Password</label>
              <input
                type="text"
                value={form.password || "password123"}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full bg-[#07070f] border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500 transition"
                placeholder="Min. 8 characters"
              />
            </div>
          )}
          <div className="flex items-center justify-between p-3 bg-white/3 rounded-xl border border-white/5">
            <div>
              <p className="text-sm font-medium">Account Status</p>
              <p className="text-xs text-gray-500">User can login to the platform</p>
            </div>
            <button
              type="button"
              onClick={() => setForm({ ...form, isActive: !form.isActive })}
              className={`relative h-6 w-11 rounded-full transition-colors duration-200 ${form.isActive ? "bg-indigo-600" : "bg-white/10"}`}
            >
              <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform duration-200 ${form.isActive ? "translate-x-5" : "translate-x-0.5"}`} />
            </button>
          </div>
          <div className="pt-2 flex gap-3">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 rounded-xl text-sm font-semibold transition flex items-center justify-center gap-2"
            >
              {saving ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
              {saving ? "Saving..." : user ? "Save Changes" : "Create User"}
            </button>
            <button type="button" onClick={onClose} className="px-4 py-2.5 bg-white/5 border border-white/10 hover:bg-white/8 rounded-xl text-sm text-gray-400 transition">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

const PAGE_SIZE = 10;

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [selected, setSelected] = useState([]);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const res = await api.get("/admin/users?limit=100");
      setUsers(res.data.data?.users || []);
    } catch (err) {
      toast.error("Failed to fetch user directory");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleSave = async (form) => {
    if (modal?.mode === "edit" && modal?.user?._id) {
      await api.put(`/admin/users/${modal.user._id}`, form);
      toast.success("User updated successfully!");
    } else {
      await api.post("/admin/users", form);
      toast.success(`New ${form.role.toUpperCase()} account created successfully!`);
    }
    fetchUsers();
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/admin/users/${id}`);
      toast.success("User deleted successfully!");
      setDeleteConfirmId(null);
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || "Failed to delete user");
    }
  };

  const handleToggleActive = async (user) => {
    try {
      await api.put(`/admin/users/${user._id}`, { isActive: !user.isActive });
      toast.success(`User ${user.isActive ? "deactivated" : "activated"} successfully!`);
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update user status");
    }
  };

  const handleBulkAction = async (action) => {
    if (selected.length === 0) return;
    if (action === "delete" && !window.confirm(`Are you sure you want to permanently delete ${selected.length} selected users?`)) return;

    try {
      await Promise.all(
        selected.map((id) => {
          if (action === "delete") return api.delete(`/admin/users/${id}`);
          if (action === "activate") return api.put(`/admin/users/${id}`, { isActive: true });
          if (action === "deactivate") return api.put(`/admin/users/${id}`, { isActive: false });
          return Promise.resolve();
        })
      );
      toast.success(`Bulk ${action} completed successfully!`);
      setSelected([]);
      fetchUsers();
    } catch (err) {
      toast.error("Failed to perform bulk action");
    }
  };

  const filtered = users.filter((u) => {
    const matchesSearch = (u.name || "").toLowerCase().includes(search.toLowerCase()) || (u.email || "").toLowerCase().includes(search.toLowerCase());
    const matchesRole = roleFilter === "all" || u.role === roleFilter;
    const matchesStatus = statusFilter === "all" || (statusFilter === "active" ? u.isActive : !u.isActive);
    return matchesSearch && matchesRole && matchesStatus;
  });

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE) || 1;
  const pageUsers = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const toggleSelect = (id) =>
    setSelected((s) => s.includes(id) ? s.filter((x) => x !== id) : [...s, id]);

  const toggleAll = () =>
    setSelected(selected.length === pageUsers.length ? [] : pageUsers.map((u) => u._id));

  const statsTotal = users.length;
  const statsActive = users.filter((u) => u.isActive).length;
  const statsStudents = users.filter((u) => u.role === "student").length;
  const statsFaculty = users.filter((u) => u.role === "faculty").length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">User Management</h1>
          <p className="text-gray-400 mt-1 text-sm">Create, edit, and manage all platform users and their roles.</p>
        </div>
        <button
          onClick={() => setModal({ mode: "create" })}
          className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 rounded-xl text-sm font-semibold shadow-lg shadow-indigo-600/20 transition self-start"
        >
          <Plus className="h-4 w-4" />
          Add User
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Users", value: statsTotal, icon: Users, color: "text-indigo-400", bg: "bg-indigo-500/10" },
          { label: "Active", value: statsActive, icon: UserCheck, color: "text-emerald-400", bg: "bg-emerald-500/10" },
          { label: "Students", value: statsStudents, icon: GraduationCap, color: "text-blue-400", bg: "bg-blue-500/10" },
          { label: "Faculty", value: statsFaculty, icon: User, color: "text-purple-400", bg: "bg-purple-500/10" },
        ].map((s) => {
          const SIcon = s.icon;
          return (
            <div key={s.label} className="flex items-center gap-4 p-4 bg-[#0f0f1a] border border-white/5 rounded-xl">
              <div className={`h-10 w-10 rounded-xl ${s.bg} flex items-center justify-center flex-shrink-0`}>
                <SIcon className={`h-5 w-5 ${s.color}`} />
              </div>
              <div>
                <p className="text-xl font-extrabold">{s.value}</p>
                <p className="text-xs text-gray-400">{s.label}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search by name or email..."
            className="w-full bg-[#0f0f1a] border border-white/8 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500 transition"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }}
          className="bg-[#0f0f1a] border border-white/8 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500 transition text-gray-300"
        >
          <option value="all">All Roles</option>
          {ROLES.map((r) => <option key={r} value={r}>{ROLE_CONFIG[r]?.label}</option>)}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="bg-[#0f0f1a] border border-white/8 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500 transition text-gray-300"
        >
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-[#0f0f1a] border border-white/5 rounded-2xl overflow-hidden">
        {/* Bulk Actions Bar */}
        {selected.length > 0 && (
          <div className="flex items-center gap-4 px-5 py-3 bg-indigo-500/10 border-b border-indigo-500/20">
            <span className="text-sm text-indigo-400 font-medium">{selected.length} selected</span>
            <button onClick={() => handleBulkAction("activate")} className="text-xs text-emerald-400 hover:text-emerald-300 font-medium transition">Activate</button>
            <button onClick={() => handleBulkAction("deactivate")} className="text-xs text-amber-400 hover:text-amber-300 font-medium transition">Deactivate</button>
            <button onClick={() => handleBulkAction("delete")} className="text-xs text-red-400 hover:text-red-300 font-medium transition">Delete</button>
          </div>
        )}

        {/* Desktop Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/5">
                <th className="px-5 py-3.5 text-left">
                  <input
                    type="checkbox"
                    checked={selected.length === pageUsers.length && pageUsers.length > 0}
                    onChange={toggleAll}
                    className="rounded"
                  />
                </th>
                <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">User</th>
                <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider hidden md:table-cell">Department</th>
                <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Role</th>
                <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider hidden lg:table-cell">Status</th>
                <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider hidden lg:table-cell">Joined</th>
                <th className="px-5 py-3.5 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody>
              {pageUsers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-16 text-gray-500">
                    <Users className="h-10 w-10 mx-auto mb-3 opacity-30" />
                    <p className="text-sm">No users found matching your filters.</p>
                  </td>
                </tr>
              ) : pageUsers.map((u) => {
                const rc = ROLE_CONFIG[u.role];
                return (
                  <tr key={u._id} className="border-b border-white/3 hover:bg-white/2 transition group">
                    <td className="px-5 py-3.5">
                      <input
                        type="checkbox"
                        checked={selected.includes(u._id)}
                        onChange={() => toggleSelect(u._id)}
                        className="rounded"
                      />
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center font-bold text-sm flex-shrink-0 shadow">
                          {u.name ? u.name[0].toUpperCase() : "U"}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-white">{u.name || "Unnamed User"}</p>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <Mail className="h-3 w-3 text-gray-600" />
                            <p className="text-xs text-gray-500">{u.email}</p>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 hidden md:table-cell">
                      <div className="flex items-center gap-1.5 text-sm text-gray-400">
                        <Building2 className="h-3.5 w-3.5 text-gray-600" />
                        {typeof u.department === "object" ? (u.department?.name || u.department?.code || "General") : (u.department || "General")}
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border capitalize ${rc?.color || ""}`}>
                        {rc?.label || u.role}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 hidden lg:table-cell">
                      <div className="flex items-center gap-2">
                        <div className={`h-2 w-2 rounded-full ${u.isActive ? "bg-emerald-400" : "bg-red-400"}`} />
                        <span className={`text-xs font-medium ${u.isActive ? "text-emerald-400" : "text-red-400"}`}>
                          {u.isActive ? "Active" : "Inactive"}
                        </span>
                        {!u.isVerified && (
                          <span className="text-[10px] bg-amber-500/10 border border-amber-500/20 text-amber-400 px-1.5 py-0.5 rounded-full">
                            Unverified
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 hidden lg:table-cell text-xs text-gray-500">
                      {u.createdAt ? new Date(u.createdAt).toLocaleDateString("en-IN") : "—"}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1 transition">
                        <button
                          onClick={() => handleToggleActive(u)}
                          title={u.isActive ? "Deactivate" : "Activate"}
                          className={`p-1.5 rounded-lg border transition ${u.isActive ? "hover:bg-amber-500/10 hover:border-amber-500/20 hover:text-amber-400" : "hover:bg-emerald-500/10 hover:border-emerald-500/20 hover:text-emerald-400"} bg-white/5 border-white/8 text-gray-500`}
                        >
                          {u.isActive ? <UserX className="h-3.5 w-3.5" /> : <UserCheck className="h-3.5 w-3.5" />}
                        </button>
                        <button
                          onClick={() => setModal({ mode: "edit", user: u })}
                          className="p-1.5 rounded-lg bg-white/5 border border-white/8 hover:bg-indigo-500/10 hover:border-indigo-500/20 hover:text-indigo-400 text-gray-500 transition"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        {deleteConfirmId === u._id ? (
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleDelete(u._id)}
                              className="px-2 py-1 bg-red-600 hover:bg-red-500 text-white text-xs font-bold rounded-lg transition"
                            >
                              Confirm Delete?
                            </button>
                            <button
                              onClick={() => setDeleteConfirmId(null)}
                              className="px-2 py-1 bg-white/10 hover:bg-white/20 text-gray-300 text-xs rounded-lg transition"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setDeleteConfirmId(u._id)}
                            title="Delete user"
                            className="p-1.5 rounded-lg bg-white/5 border border-white/8 hover:bg-red-500/10 hover:border-red-500/20 hover:text-red-400 text-gray-500 transition"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-5 py-4 border-t border-white/5">
            <p className="text-xs text-gray-500">
              Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length} users
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-1.5 rounded-lg hover:bg-white/5 text-gray-400 hover:text-white disabled:opacity-30 transition"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const pageNum = i + 1;
                return (
                  <button
                    key={pageNum}
                    onClick={() => setPage(pageNum)}
                    className={`h-8 w-8 rounded-lg text-xs font-semibold transition ${
                      page === pageNum
                        ? "bg-indigo-600/20 border border-indigo-500/30 text-indigo-400"
                        : "hover:bg-white/5 text-gray-400 hover:text-white"
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="p-1.5 rounded-lg hover:bg-white/5 text-gray-400 hover:text-white disabled:opacity-30 transition"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal */}
      {modal && (
        <UserModal
          user={modal.user}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
