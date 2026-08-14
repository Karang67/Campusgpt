import React, { useState, useEffect } from "react";
import { Users, FileText, BarChart3, Shield, Loader2, UserCheck, UserX, Edit2, Trash2, Search, ChevronDown, Plus } from "lucide-react";
import { adminApi } from "../../services/api.js";
import toast from "react-hot-toast";

const ROLE_COLORS = {
  student: "text-indigo-400 bg-indigo-500/10 border-indigo-500/20",
  faculty: "text-purple-400 bg-purple-500/10 border-purple-500/20",
  hod: "text-pink-400 bg-pink-500/10 border-pink-500/20",
  admin: "text-amber-400 bg-amber-500/10 border-amber-500/20",
  super_admin: "text-red-400 bg-red-500/10 border-red-500/20",
};

function StatCard({ label, value, icon: Icon, color = "indigo" }) {
  return (
    <div className="bg-[#0f0f1a] border border-white/5 rounded-2xl p-5">
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs text-gray-400">{label}</p>
        <div className={`h-8 w-8 rounded-xl bg-${color}-500/10 border border-${color}-500/20 flex items-center justify-center`}>
          <Icon className={`h-4 w-4 text-${color}-400`} />
        </div>
      </div>
      <div className="text-3xl font-extrabold">{value ?? "—"}</div>
    </div>
  );
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview"); // overview | users | departments
  const [search, setSearch] = useState("");
  const [editingUser, setEditingUser] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [page, setPage] = useState(1);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [statsRes, usersRes] = await Promise.all([
        adminApi.getStats().catch(() => ({ data: { data: {} } })),
        adminApi.getUsers({ limit: 50 }).catch(() => ({ data: { data: { users: [] } } })),
      ]);
      setStats(statsRes.data.data);
      setUsers(usersRes.data.data?.users || []);
    } catch {
      toast.error("Failed to load admin data");
    } finally {
      setIsLoading(false);
    }
  };

  const updateUserRole = async (userId, role) => {
    try {
      await adminApi.updateUser(userId, { role });
      setUsers((prev) => prev.map((u) => u._id === userId ? { ...u, role } : u));
      toast.success("User role updated");
      setEditingUser(null);
    } catch {
      toast.error("Failed to update user");
    }
  };

  const toggleUserStatus = async (userId, isActive) => {
    try {
      await adminApi.updateUser(userId, { isActive: !isActive });
      setUsers((prev) => prev.map((u) => u._id === userId ? { ...u, isActive: !isActive } : u));
      toast.success(`User ${isActive ? "deactivated" : "activated"}`);
    } catch {
      toast.error("Failed to update user status");
    }
  };

  const handleDeleteUser = async (userId) => {
    try {
      await adminApi.deleteUser(userId);
      setUsers((prev) => prev.filter((u) => u._id !== userId));
      setDeleteConfirmId(null);
      toast.success("User deleted successfully!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete user");
    }
  };

  const filteredUsers = users.filter(
    (u) => u.name?.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div>
        <h2 className="text-3xl font-extrabold tracking-tight flex items-center gap-3">
          <Shield className="h-8 w-8 text-amber-400" />
          Admin Panel
        </h2>
        <p className="text-gray-400 mt-1">Manage users, departments, documents, and system settings</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-white/5 pb-1">
        {[
          { key: "overview", label: "Overview" },
          { key: "users", label: `Users (${users.length})` },
          { key: "departments", label: "Departments" },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-5 py-2.5 text-sm font-medium rounded-t-xl transition ${
              activeTab === tab.key ? "text-amber-400 border-b-2 border-amber-500 bg-amber-500/5" : "text-gray-400 hover:text-white"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 text-amber-400 animate-spin" />
        </div>
      ) : (
        <>
          {/* Overview */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <StatCard label="Total Users" value={stats?.totalUsers ?? users.length} icon={Users} color="indigo" />
                <StatCard label="Documents" value={stats?.totalDocuments ?? "—"} icon={FileText} color="purple" />
                <StatCard label="AI Queries Today" value={stats?.queriesToday ?? "—"} icon={BarChart3} color="pink" />
                <StatCard label="Departments" value={stats?.totalDepartments ?? "—"} icon={Shield} color="amber" />
              </div>

              {/* Role breakdown */}
              <div className="bg-[#0f0f1a] border border-white/5 rounded-2xl p-6">
                <h3 className="font-bold mb-4">Users by Role</h3>
                <div className="space-y-3">
                  {["student", "faculty", "hod", "admin", "super_admin"].map((role) => {
                    const count = users.filter((u) => u.role === role).length;
                    const pct = users.length > 0 ? (count / users.length) * 100 : 0;
                    return (
                      <div key={role} className="flex items-center gap-3">
                        <span className={`text-xs px-2 py-0.5 rounded-md border font-semibold capitalize ${ROLE_COLORS[role]} w-24 text-center`}>
                          {role.replace("_", " ")}
                        </span>
                        <div className="flex-1 bg-white/5 rounded-full h-2 overflow-hidden">
                          <div className="h-full bg-indigo-500 rounded-full transition-all duration-700" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="text-xs text-gray-400 w-8 text-right">{count}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Users */}
          {activeTab === "users" && (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search by name or email..."
                    className="w-full bg-[#0f0f1a] border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500 transition"
                  />
                </div>
              </div>

              <div className="bg-[#0f0f1a] border border-white/5 rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-white/5 text-xs text-gray-400 uppercase tracking-wider">
                        <th className="text-left px-5 py-3">Name</th>
                        <th className="text-left px-5 py-3">Email</th>
                        <th className="text-left px-5 py-3">Role</th>
                        <th className="text-left px-5 py-3">Status</th>
                        <th className="text-left px-5 py-3">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.04]">
                      {filteredUsers.slice(0, 20).map((u) => (
                        <tr key={u._id} className="hover:bg-white/[0.02] transition">
                          <td className="px-5 py-3">
                            <div className="flex items-center gap-2">
                              <div className="h-7 w-7 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-xs font-bold">
                                {u.name?.[0]?.toUpperCase()}
                              </div>
                              <span className="font-medium">{u.name}</span>
                            </div>
                          </td>
                          <td className="px-5 py-3 text-gray-400">{u.email}</td>
                          <td className="px-5 py-3">
                            {editingUser === u._id ? (
                              <select
                                defaultValue={u.role}
                                onChange={(e) => updateUserRole(u._id, e.target.value)}
                                className="bg-[#07070f] border border-white/10 rounded-lg px-2 py-1 text-xs focus:outline-none"
                              >
                                {["student", "faculty", "hod", "admin", "super_admin"].map((r) => (
                                  <option key={r} value={r}>{r}</option>
                                ))}
                              </select>
                            ) : (
                              <span className={`text-xs px-2 py-0.5 rounded-md border font-semibold capitalize ${ROLE_COLORS[u.role]}`}>
                                {u.role?.replace("_", " ")}
                              </span>
                            )}
                          </td>
                          <td className="px-5 py-3">
                            <span className={`text-xs px-2 py-0.5 rounded-md border font-semibold ${u.isActive ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" : "text-red-400 bg-red-500/10 border-red-500/20"}`}>
                              {u.isActive ? "Active" : "Inactive"}
                            </span>
                          </td>
                          <td className="px-5 py-3">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => setEditingUser(editingUser === u._id ? null : u._id)}
                                className="p-1.5 text-gray-400 hover:text-indigo-400 hover:bg-indigo-500/10 rounded-lg transition"
                                title="Edit role"
                              >
                                <Edit2 className="h-3.5 w-3.5" />
                              </button>
                              <button
                                onClick={() => toggleUserStatus(u._id, u.isActive)}
                                className={`p-1.5 rounded-lg transition ${u.isActive ? "text-gray-400 hover:text-amber-400 hover:bg-amber-500/10" : "text-gray-400 hover:text-emerald-400 hover:bg-emerald-500/10"}`}
                                title={u.isActive ? "Deactivate" : "Activate"}
                              >
                                {u.isActive ? <UserX className="h-3.5 w-3.5" /> : <UserCheck className="h-3.5 w-3.5" />}
                              </button>
                              {deleteConfirmId === u._id ? (
                                <div className="flex items-center gap-1">
                                  <button
                                    onClick={() => handleDeleteUser(u._id)}
                                    className="px-2 py-0.5 bg-red-600 hover:bg-red-500 text-white text-xs font-bold rounded-lg transition"
                                  >
                                    Confirm Delete?
                                  </button>
                                  <button
                                    onClick={() => setDeleteConfirmId(null)}
                                    className="px-2 py-0.5 bg-white/10 hover:bg-white/20 text-gray-300 text-xs rounded-lg transition"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              ) : (
                                <button
                                  onClick={() => setDeleteConfirmId(u._id)}
                                  className="p-1.5 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition"
                                  title="Delete user"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {filteredUsers.length === 0 && (
                  <div className="text-center py-8 text-gray-400 text-sm">No users found</div>
                )}
              </div>
            </div>
          )}

          {/* Departments */}
          {activeTab === "departments" && (
            <DepartmentsTab />
          )}
        </>
      )}
    </div>
  );
}

function DepartmentsTab() {
  const [departments, setDepartments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", code: "" });

  useEffect(() => {
    adminApi.getDepartments()
      .then((res) => setDepartments(res.data.data?.departments || []))
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, []);

  const createDept = async () => {
    if (!form.name || !form.code) return toast.error("Name and code are required");
    try {
      const res = await adminApi.createDepartment(form);
      setDepartments((prev) => [res.data.data.department, ...prev]);
      setForm({ name: "", code: "" });
      setShowForm(false);
      toast.success("Department created");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed");
    }
  };

  const deleteDept = async (id) => {
    try {
      await adminApi.deleteDepartment(id);
      setDepartments((prev) => prev.filter((d) => d._id !== id));
      toast.success("Department deleted");
    } catch {
      toast.error("Failed to delete");
    }
  };

  if (isLoading) return <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 text-amber-400 animate-spin" /></div>;

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-500 rounded-xl text-sm font-semibold transition">
          <Plus className="h-4 w-4" /> Add Department
        </button>
      </div>

      {showForm && (
        <div className="bg-[#0f0f1a] border border-white/8 rounded-2xl p-5 flex gap-3">
          <input value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} placeholder="Department name" className="flex-1 bg-[#07070f] border border-white/10 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-amber-500 transition" />
          <input value={form.code} onChange={(e) => setForm((p) => ({ ...p, code: e.target.value.toUpperCase() }))} placeholder="Code (e.g. MCA)" className="w-32 bg-[#07070f] border border-white/10 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-amber-500 transition" />
          <button onClick={createDept} className="px-4 py-2.5 bg-amber-600 hover:bg-amber-500 rounded-xl text-sm font-semibold transition">Create</button>
        </div>
      )}

      {departments.length === 0 ? (
        <div className="text-center py-12 bg-[#0f0f1a] border border-white/5 rounded-2xl text-gray-400">No departments yet.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {departments.map((d) => (
            <div key={d._id} className="bg-[#0f0f1a] border border-white/5 rounded-2xl p-5 flex items-center justify-between">
              <div>
                <p className="font-bold">{d.name}</p>
                <p className="text-xs text-gray-400 font-mono">{d.code}</p>
              </div>
              <button onClick={() => deleteDept(d._id)} className="p-2 text-red-400 hover:bg-red-500/10 rounded-xl transition">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
