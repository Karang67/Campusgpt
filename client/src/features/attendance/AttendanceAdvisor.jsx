import React, { useState, useEffect } from "react";
import { TrendingUp, AlertTriangle, CheckCircle, Clock, Plus, Loader2, Brain, BookOpen, Save } from "lucide-react";
import { aiApi } from "../../services/api.js";
import toast from "react-hot-toast";

const StatusBadge = ({ status }) => {
  const cfg = {
    safe: { color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20", label: "✅ Safe" },
    warning: { color: "text-amber-400 bg-amber-500/10 border-amber-500/20", label: "⚠️ At Risk" },
    danger: { color: "text-red-400 bg-red-500/10 border-red-500/20", label: "❌ Danger" },
  };
  const c = cfg[status] || cfg.safe;
  return <span className={`text-xs font-bold px-2 py-1 rounded-md border ${c.color}`}>{c.label}</span>;
};

function ProgressBar({ value, max = 100 }) {
  const pct = Math.min((value / max) * 100, 100);
  const color = value >= 75 ? "bg-emerald-500" : value >= 65 ? "bg-amber-500" : "bg-red-500";
  return (
    <div className="w-full bg-white/5 rounded-full h-2.5 overflow-hidden">
      <div className={`h-full ${color} rounded-full transition-all duration-700`} style={{ width: `${pct}%` }} />
    </div>
  );
}

export default function AttendanceAdvisor() {
  const [records, setRecords] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCalculator, setShowCalculator] = useState(false);
  const [isCalculating, setIsCalculating] = useState(false);
  const [result, setResult] = useState(null);
  const [form, setForm] = useState({
    subjectName: "",
    present: "",
    absent: "",
    totalRequired: 20,
  });

  useEffect(() => {
    loadRecords();
  }, []);

  const loadRecords = async () => {
    try {
      const res = await aiApi.getAttendance();
      setRecords(res.data.data.records);
    } catch {
      // Not critical if empty
    } finally {
      setIsLoading(false);
    }
  };

  const handleCalculate = async () => {
    const present = parseInt(form.present);
    const absent = parseInt(form.absent);
    if (isNaN(present) || isNaN(absent)) {
      toast.error("Please enter valid numbers");
      return;
    }
    setIsCalculating(true);
    setResult(null);
    try {
      const res = await aiApi.predictAttendance({
        present,
        absent,
        totalRequired: parseInt(form.totalRequired),
        subjectName: form.subjectName,
      });
      setResult(res.data.data);
      if (form.subjectName) await loadRecords();
    } catch (err) {
      toast.error(err.response?.data?.message || "Calculation failed");
    } finally {
      setIsCalculating(false);
    }
  };

  const summaryStats = {
    total: records.length,
    safe: records.filter((r) => r.status === "safe").length,
    warning: records.filter((r) => r.status === "warning").length,
    danger: records.filter((r) => r.status === "danger").length,
    avgPct: records.length > 0 ? (records.reduce((a, r) => a + r.percentage, 0) / records.length).toFixed(1) : 0,
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight flex items-center gap-3">
            <TrendingUp className="h-8 w-8 text-purple-400" />
            Attendance Advisor
          </h2>
          <p className="text-gray-400 mt-1">Track attendance, calculate requirements, and get AI-powered advice</p>
        </div>
        <button
          onClick={() => setShowCalculator(!showCalculator)}
          className="flex items-center gap-2 px-5 py-2.5 bg-purple-600 hover:bg-purple-500 rounded-xl font-semibold text-sm transition"
        >
          <Plus className="h-4 w-4" /> Calculate Attendance
        </button>
      </div>

      {/* Summary cards */}
      {records.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Total Subjects", value: summaryStats.total, color: "indigo" },
            { label: "Safe", value: summaryStats.safe, color: "emerald" },
            { label: "At Risk", value: summaryStats.warning, color: "amber" },
            { label: "Avg Attendance", value: `${summaryStats.avgPct}%`, color: "purple" },
          ].map((s) => (
            <div key={s.label} className="bg-[#0f0f1a] border border-white/5 rounded-2xl p-4 text-center">
              <div className={`text-3xl font-extrabold text-${s.color}-400 mb-1`}>{s.value}</div>
              <div className="text-xs text-gray-400">{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Calculator */}
      {showCalculator && (
        <div className="bg-[#0f0f1a] border border-white/8 rounded-2xl p-6 space-y-5">
          <h3 className="font-bold flex items-center gap-2">
            <Brain className="h-5 w-5 text-purple-400" /> AI Attendance Calculator
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Subject Name (optional)</label>
              <input
                type="text"
                value={form.subjectName}
                onChange={(e) => setForm((p) => ({ ...p, subjectName: e.target.value }))}
                className="w-full bg-[#07070f] border border-white/10 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-purple-500 transition"
                placeholder="e.g. Data Structures"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Remaining Classes</label>
              <input
                type="number"
                value={form.totalRequired}
                onChange={(e) => setForm((p) => ({ ...p, totalRequired: e.target.value }))}
                className="w-full bg-[#07070f] border border-white/10 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-purple-500 transition"
                min={0}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Classes Attended *</label>
              <input
                type="number"
                value={form.present}
                onChange={(e) => setForm((p) => ({ ...p, present: e.target.value }))}
                className="w-full bg-[#07070f] border border-white/10 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-purple-500 transition"
                placeholder="e.g. 45"
                min={0}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Classes Missed *</label>
              <input
                type="number"
                value={form.absent}
                onChange={(e) => setForm((p) => ({ ...p, absent: e.target.value }))}
                className="w-full bg-[#07070f] border border-white/10 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-purple-500 transition"
                placeholder="e.g. 10"
                min={0}
              />
            </div>
          </div>

          <button
            onClick={handleCalculate}
            disabled={isCalculating}
            className="w-full py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 rounded-xl font-semibold text-sm transition flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {isCalculating ? <><Loader2 className="h-4 w-4 animate-spin" /> Calculating...</> : <><Brain className="h-4 w-4" /> Calculate & Get AI Advice</>}
          </button>

          {/* Result */}
          {result && (
            <div className="mt-4 p-5 bg-white/[0.02] border border-white/8 rounded-2xl space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-lg">{form.subjectName || "Result"}</h4>
                <StatusBadge status={result.status} />
              </div>

              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-400">Current Attendance</span>
                  <span className="font-bold text-white">{result.currentPercentage}%</span>
                </div>
                <ProgressBar value={result.currentPercentage} />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>0%</span>
                  <span className="text-amber-400">65% (condonation)</span>
                  <span className="text-emerald-400">75% (minimum)</span>
                  <span>100%</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="text-center p-3 bg-white/[0.03] rounded-xl border border-white/5">
                  <div className="text-2xl font-bold text-white">{result.classesAttended}</div>
                  <div className="text-xs text-gray-400">Classes Attended</div>
                </div>
                <div className="text-center p-3 bg-white/[0.03] rounded-xl border border-white/5">
                  <div className={`text-2xl font-bold ${result.classesNeededFor75 > 0 ? "text-amber-400" : "text-emerald-400"}`}>
                    {result.classesNeededFor75}
                  </div>
                  <div className="text-xs text-gray-400">Classes Needed for 75%</div>
                </div>
                <div className="text-center p-3 bg-white/[0.03] rounded-xl border border-white/5">
                  <div className={`text-2xl font-bold ${result.classesCanMiss > 0 ? "text-emerald-400" : "text-red-400"}`}>
                    {result.classesCanMiss}
                  </div>
                  <div className="text-xs text-gray-400">Can Still Miss</div>
                </div>
              </div>

              {result.advice && (
                <div className="p-4 bg-indigo-500/5 border border-indigo-500/20 rounded-xl">
                  <p className="text-xs font-semibold text-indigo-400 mb-1">🤖 AI Advice</p>
                  <p className="text-sm text-gray-300">{result.advice}</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Records list */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 text-purple-400 animate-spin" />
        </div>
      ) : records.length === 0 ? (
        <div className="text-center py-16 bg-[#0f0f1a] border border-white/5 rounded-2xl">
          <TrendingUp className="h-12 w-12 text-gray-600 mx-auto mb-3" />
          <p className="text-gray-400 mb-2">No attendance records yet.</p>
          <p className="text-xs text-gray-500">Use the calculator above to track your subject attendance.</p>
        </div>
      ) : (
        <div className="space-y-3">
          <h3 className="font-bold text-lg">Your Subjects</h3>
          {records.map((r) => (
            <div key={r._id} className="bg-[#0f0f1a] border border-white/5 rounded-2xl p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <BookOpen className="h-5 w-5 text-purple-400" />
                  <div>
                    <h4 className="font-bold text-sm">{r.subject}</h4>
                    {r.subjectCode && <p className="text-xs text-gray-500">{r.subjectCode}</p>}
                  </div>
                </div>
                <StatusBadge status={r.status} />
              </div>
              <ProgressBar value={r.percentage} />
              <div className="flex justify-between text-xs text-gray-400 mt-2">
                <span>{r.present} attended / {r.total} total</span>
                <span className="font-semibold text-white">{r.percentage}%</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
