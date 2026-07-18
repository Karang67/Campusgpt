import React, { useState, useEffect } from "react";
import { ShieldAlert, Search, Filter, Loader2, ChevronLeft, ChevronRight } from "lucide-react";
import { adminApi } from "../../services/api.js";
import toast from "react-hot-toast";

const ACTION_COLORS = {
  login: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  logout: "text-gray-400 bg-gray-500/10 border-gray-500/20",
  upload: "text-indigo-400 bg-indigo-500/10 border-indigo-500/20",
  download: "text-blue-400 bg-blue-500/10 border-blue-500/20",
  delete: "text-red-400 bg-red-500/10 border-red-500/20",
  update: "text-amber-400 bg-amber-500/10 border-amber-500/20",
  register: "text-purple-400 bg-purple-500/10 border-purple-500/20",
};

export default function AuditLogs() {
  const [logs, setLogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const LIMIT = 20;

  useEffect(() => {
    loadLogs();
  }, [page, actionFilter]);

  const loadLogs = async () => {
    setIsLoading(true);
    try {
      const params = { page, limit: LIMIT };
      if (actionFilter) params.action = actionFilter;
      if (search) params.search = search;
      const res = await adminApi.getAuditLogs(params);
      setLogs(res.data.data?.logs || []);
      setTotal(res.data.data?.total || 0);
    } catch {
      toast.error("Failed to load audit logs");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <h2 className="text-3xl font-extrabold tracking-tight flex items-center gap-3">
          <ShieldAlert className="h-8 w-8 text-red-400" />
          Audit Logs
        </h2>
        <p className="text-gray-400 mt-1">Full activity trail of all user and system actions</p>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && loadLogs()}
            placeholder="Search by email, action, resource..."
            className="w-full bg-[#0f0f1a] border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-red-500 transition"
          />
        </div>
        <select
          value={actionFilter}
          onChange={(e) => { setActionFilter(e.target.value); setPage(1); }}
          className="bg-[#0f0f1a] border border-white/10 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-red-500 transition"
        >
          <option value="">All Actions</option>
          {["login", "logout", "upload", "download", "delete", "update", "register"].map((a) => (
            <option key={a} value={a}>{a}</option>
          ))}
        </select>
        <button onClick={loadLogs} className="px-4 py-2.5 bg-red-600/20 hover:bg-red-600/30 border border-red-500/20 text-red-400 rounded-xl text-sm font-semibold transition">
          <Filter className="h-4 w-4" />
        </button>
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 text-red-400 animate-spin" /></div>
      ) : logs.length === 0 ? (
        <div className="text-center py-16 bg-[#0f0f1a] border border-white/5 rounded-2xl">
          <ShieldAlert className="h-12 w-12 text-gray-600 mx-auto mb-3" />
          <p className="text-gray-400">No audit logs found</p>
        </div>
      ) : (
        <>
          <div className="bg-[#0f0f1a] border border-white/5 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/5 text-xs text-gray-400 uppercase tracking-wider">
                    <th className="text-left px-5 py-3">Timestamp</th>
                    <th className="text-left px-5 py-3">User</th>
                    <th className="text-left px-5 py-3">Action</th>
                    <th className="text-left px-5 py-3">Resource</th>
                    <th className="text-left px-5 py-3">IP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.04]">
                  {logs.map((log) => (
                    <tr key={log._id} className="hover:bg-white/[0.02] transition">
                      <td className="px-5 py-3 text-xs text-gray-400 whitespace-nowrap">
                        {new Date(log.createdAt).toLocaleString("en-IN", { dateStyle: "short", timeStyle: "short" })}
                      </td>
                      <td className="px-5 py-3">
                        <div>
                          <p className="text-xs font-medium">{log.userEmail || log.user?.email || "—"}</p>
                          <p className="text-[10px] text-gray-500 capitalize">{log.userRole || log.user?.role}</p>
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <span className={`text-[10px] px-2 py-0.5 rounded-md border font-semibold capitalize ${ACTION_COLORS[log.action] || "text-gray-400 bg-gray-500/10 border-gray-500/20"}`}>
                          {log.action}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-xs text-gray-400">
                        {log.resource || "—"}
                        {log.details?.title && <span className="text-gray-500"> · {log.details.title}</span>}
                      </td>
                      <td className="px-5 py-3 text-[10px] font-mono text-gray-500">{log.ip || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between text-sm text-gray-400">
            <span>{total} total records · Page {page} of {Math.ceil(total / LIMIT)}</span>
            <div className="flex gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-2 bg-white/5 hover:bg-white/10 disabled:opacity-30 rounded-lg transition"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={() => setPage((p) => p + 1)}
                disabled={page >= Math.ceil(total / LIMIT)}
                className="p-2 bg-white/5 hover:bg-white/10 disabled:opacity-30 rounded-lg transition"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
