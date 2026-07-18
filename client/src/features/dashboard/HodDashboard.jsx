import React, { useState, useEffect } from "react";
import { 
  Users, ShieldAlert, FileText, CheckCircle2, XCircle, 
  BarChart3, RefreshCw, Plus, Trash2, Send, Download, 
  Database, UserCheck, Calendar, BookOpen, AlertTriangle, 
  Sliders, Settings, Clock, Sparkles
} from "lucide-react";
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, BarChart, Bar, Legend,
  PieChart, Pie, Cell
} from "recharts";
import api from "../../lib/axios.js";
import toast from "react-hot-toast";

const COLORS = ["#6366f1", "#a855f7", "#ec4899", "#10b981", "#f59e0b"];

export default function HodDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [stats, setStats] = useState(null);
  const [loadingStats, setLoadingStats] = useState(true);

  // Tab states
  const [faculty, setFaculty] = useState([]);
  const [loadingFaculty, setLoadingFaculty] = useState(false);
  const [students, setStudents] = useState([]);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [documents, setDocuments] = useState([]);
  const [loadingDocs, setLoadingDocs] = useState(false);
  
  // Modals & form inputs
  const [showAddFaculty, setShowAddFaculty] = useState(false);
  const [newFaculty, setNewFaculty] = useState({ name: "", email: "", password: "" });
  const [rejectingDocId, setRejectingDocId] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");

  // Academic inputs
  const [academicData, setAcademicData] = useState({ courses: [], subjects: [], timetables: [] });
  const [showAddSubject, setShowAddSubject] = useState(false);
  const [newSubject, setNewSubject] = useState({ name: "", code: "", course: "", semester: 1, credits: 4 });
  const [showAddCourse, setShowAddCourse] = useState(false);
  const [newCourse, setNewCourse] = useState({ name: "", code: "", semestersCount: 8 });

  // Notices
  const [notice, setNotice] = useState({ title: "", content: "", category: "notice" });

  // AI & Settings
  const [aiStatus, setAiStatus] = useState(null);
  const [deptSettings, setDeptSettings] = useState({ name: "", description: "", settings: {} });
  const [auditLogs, setAuditLogs] = useState([]);

  // Fetch Dashboard Stats
  const fetchStats = async () => {
    setLoadingStats(true);
    try {
      const res = await api.get("/hod/dashboard-stats");
      setStats(res.data.data);
    } catch {
      toast.error("Failed to load dashboard stats");
    } finally {
      setLoadingStats(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  // Handle Tab Loading
  useEffect(() => {
    if (activeTab === "faculty") fetchFaculty();
    if (activeTab === "students") fetchStudents();
    if (activeTab === "approvals") fetchPendingDocuments();
    if (activeTab === "academics") fetchAcademics();
    if (activeTab === "ai") fetchAIStatus();
    if (activeTab === "settings") fetchSettings();
    if (activeTab === "audit") fetchAuditLogs();
  }, [activeTab]);

  // API Requests
  const fetchFaculty = async () => {
    setLoadingFaculty(true);
    try {
      const res = await api.get("/hod/faculty");
      setFaculty(res.data.data.faculty);
    } catch {
      toast.error("Failed to load faculty roster");
    } finally {
      setLoadingFaculty(false);
    }
  };

  const fetchStudents = async () => {
    setLoadingStudents(true);
    try {
      const res = await api.get("/hod/students");
      setStudents(res.data.data.students);
    } catch {
      toast.error("Failed to load students roster");
    } finally {
      setLoadingStudents(false);
    }
  };

  const fetchPendingDocuments = async () => {
    setLoadingDocs(true);
    try {
      const res = await api.get("/documents?status=pending");
      setDocuments(res.data.data.documents);
    } catch {
      toast.error("Failed to load pending reviews");
    } finally {
      setLoadingDocs(false);
    }
  };

  const fetchAcademics = async () => {
    try {
      const res = await api.get("/hod/academics");
      setAcademicData(res.data.data);
    } catch {
      toast.error("Failed to load academics");
    }
  };

  const fetchAIStatus = async () => {
    try {
      const res = await api.get("/hod/vector-status");
      setAiStatus(res.data.data);
    } catch {
      toast.error("Failed to load vector status");
    }
  };

  const fetchSettings = async () => {
    try {
      const res = await api.get("/hod/settings");
      setDeptSettings(res.data.data.settings);
    } catch {
      toast.error("Failed to load department settings");
    }
  };

  const fetchAuditLogs = async () => {
    try {
      const res = await api.get("/hod/audit-logs");
      setAuditLogs(res.data.data.logs);
    } catch {
      toast.error("Failed to load audit logs");
    }
  };

  // Actions
  const handleAddFaculty = async (e) => {
    e.preventDefault();
    try {
      await api.post("/hod/faculty", newFaculty);
      toast.success("Faculty member registered successfully!");
      setShowAddFaculty(false);
      setNewFaculty({ name: "", email: "", password: "" });
      fetchFaculty();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add faculty");
    }
  };

  const handleToggleFaculty = async (id, currentStatus) => {
    try {
      await api.put(`/hod/faculty/${id}`, { isActive: !currentStatus });
      toast.success("Faculty status updated");
      fetchFaculty();
    } catch {
      toast.error("Failed to update status");
    }
  };

  const handleApproveDoc = async (id) => {
    try {
      await api.patch(`/documents/${id}/approve`);
      toast.success("Document approved and indexed into AI knowledge base!");
      fetchPendingDocuments();
      fetchStats();
    } catch {
      toast.error("Approval failed");
    }
  };

  const handleRejectDoc = async (e) => {
    e.preventDefault();
    try {
      await api.patch(`/documents/${rejectingDocId}/reject`, { reason: rejectionReason });
      toast.success("Document rejected");
      setRejectingDocId(null);
      setRejectionReason("");
      fetchPendingDocuments();
      fetchStats();
    } catch {
      toast.error("Rejection failed");
    }
  };

  const handleAddSubject = async (e) => {
    e.preventDefault();
    try {
      await api.post("/hod/academics/subjects", newSubject);
      toast.success("Subject created");
      setShowAddSubject(false);
      setNewSubject({ name: "", code: "", course: "", semester: 1, credits: 4 });
      fetchAcademics();
    } catch {
      toast.error("Failed to create subject");
    }
  };

  const handleAddCourse = async (e) => {
    e.preventDefault();
    try {
      await api.post("/hod/academics/courses", newCourse);
      toast.success("Course created");
      setShowAddCourse(false);
      setNewCourse({ name: "", code: "", semestersCount: 8 });
      fetchAcademics();
    } catch {
      toast.error("Failed to create course");
    }
  };

  const handlePublishNotice = async (e) => {
    e.preventDefault();
    try {
      await api.post("/hod/academics/notices", notice);
      toast.success("Announcement published and notifications broadcasted!");
      setNotice({ title: "", content: "", category: "notice" });
      fetchStats();
    } catch {
      toast.error("Failed to publish announcement");
    }
  };

  const handleReindex = async () => {
    try {
      await api.post("/hod/reindex");
      toast.success("Re-indexing process started in background");
    } catch {
      toast.error("Failed to trigger re-index");
    }
  };

  const handleUpdateSettings = async (e) => {
    e.preventDefault();
    try {
      await api.put("/hod/settings", deptSettings);
      toast.success("Department settings updated!");
      fetchSettings();
    } catch {
      toast.error("Failed to save settings");
    }
  };

  const handleDownloadReport = (type, format) => {
    window.open(`${import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1"}/hod/reports?type=${type}&format=${format}`, "_blank");
  };

  // Mock Performance Data
  const queryPerfData = [
    { name: "Mon", queries: 40, responseTime: 38 },
    { name: "Tue", queries: 55, responseTime: 42 },
    { name: "Wed", queries: 80, responseTime: 45 },
    { name: "Thu", queries: 64, responseTime: 39 },
    { name: "Fri", queries: 92, responseTime: 41 },
    { name: "Sat", queries: 32, responseTime: 35 },
    { name: "Sun", queries: 25, responseTime: 30 }
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-4 md:p-6 text-white min-h-screen bg-[#07070f]">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/5 pb-5">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-500 bg-clip-text text-transparent">
            HOD Workspace
          </h2>
          <p className="text-gray-400 text-sm mt-1">Manage operations, track analytics, publish alerts, and oversee approvals.</p>
        </div>
        <button 
          onClick={fetchStats} 
          className="flex items-center gap-2 px-4 py-2 text-sm bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/20 rounded-xl transition duration-150"
        >
          <RefreshCw className="h-4 w-4" />
          Refresh Stats
        </button>
      </div>

      {/* Tabs list */}
      <div className="flex overflow-x-auto gap-2 border-b border-white/5 pb-2 scrollbar-none">
        {[
          { id: "overview", label: "Overview", icon: BarChart3 },
          { id: "faculty", label: "Faculty", icon: Users },
          { id: "students", label: "Students", icon: UserCheck },
          { id: "approvals", label: "Pending Approvals", icon: ShieldAlert, badge: stats?.metrics?.pendingApprovals },
          { id: "academics", label: "Academics", icon: BookOpen },
          { id: "ai", label: "AI Control", icon: Database },
          { id: "reports", label: "Reports", icon: Download },
          { id: "settings", label: "Settings", icon: Sliders },
          { id: "audit", label: "Audit Timeline", icon: Clock },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 shrink-0 px-4 py-2 text-sm font-semibold rounded-xl transition ${
                isActive 
                  ? "bg-indigo-600/15 text-indigo-400 border border-indigo-500/25" 
                  : "text-gray-400 hover:text-white hover:bg-white/5 border border-transparent"
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
              {tab.badge > 0 && (
                <span className="bg-red-500/20 text-red-400 border border-red-500/30 text-[10px] px-2 py-0.5 rounded-full font-bold">
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Loading Skeleton for Main Dashboard */}
      {loadingStats && activeTab === "overview" ? (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 animate-pulse">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 bg-white/5 border border-white/5 rounded-2xl"></div>
          ))}
        </div>
      ) : (
        /* Content Tabs */
        <div className="space-y-6">
          
          {/* TAB 1: OVERVIEW */}
          {activeTab === "overview" && stats && (
            <div className="space-y-6 animate-fadeIn">
              {/* Metrics Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  { label: "Total Students", value: stats.metrics.totalStudents, icon: Users, color: "text-indigo-400" },
                  { label: "Faculty Members", value: stats.metrics.totalFaculty, icon: UserCheck, color: "text-purple-400" },
                  { label: "Total Courses", value: stats.metrics.totalCourses, icon: BookOpen, color: "text-pink-400" },
                  { label: "AI Requests Today", value: stats.metrics.aiQueriesToday, icon: Sparkles, color: "text-emerald-400" },
                ].map((m, index) => (
                  <div key={index} className="bg-[#0f0f1a] border border-white/5 p-6 rounded-2xl flex items-center justify-between">
                    <div>
                      <p className="text-gray-400 text-xs font-semibold uppercase tracking-wider">{m.label}</p>
                      <h4 className="text-3xl font-extrabold mt-2">{m.value}</h4>
                    </div>
                    <div className={`p-3 bg-white/5 rounded-xl ${m.color}`}>
                      <m.icon className="h-6 w-6" />
                    </div>
                  </div>
                ))}
              </div>

              {/* Charts Section */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* AI usage chart */}
                <div className="bg-[#0f0f1a] border border-white/5 p-6 rounded-2xl lg:col-span-2">
                  <h3 className="text-lg font-bold mb-4">Department AI Query Volume</h3>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={queryPerfData}>
                        <defs>
                          <linearGradient id="queriesGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                        <XAxis dataKey="name" stroke="#6b7280" fontSize={12} />
                        <YAxis stroke="#6b7280" fontSize={12} />
                        <Tooltip contentStyle={{ background: "#0f0f1a", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12 }} />
                        <Area type="monotone" dataKey="queries" stroke="#6366f1" fillOpacity={1} fill="url(#queriesGrad)" strokeWidth={2} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Donut chart for Attendance */}
                <div className="bg-[#0f0f1a] border border-white/5 p-6 rounded-2xl flex flex-col justify-between">
                  <div>
                    <h3 className="text-lg font-bold mb-1">Student Attendance Status</h3>
                    <p className="text-xs text-gray-500">Based on minimum 75% requirement</p>
                  </div>
                  <div className="h-48 flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={[
                            { name: "Safe (>=75%)", value: stats.attendanceOverview.safeCount },
                            { name: "Warning (65-74%)", value: stats.attendanceOverview.warningCount },
                            { name: "Danger (<65%)", value: stats.attendanceOverview.dangerCount },
                          ]}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          <Cell fill="#10b981" />
                          <Cell fill="#f59e0b" />
                          <Cell fill="#ef4444" />
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex justify-between text-xs font-semibold px-2">
                    <span className="text-[#10b981]">● Safe</span>
                    <span className="text-[#f59e0b]">● Warning</span>
                    <span className="text-[#ef4444]">● Danger</span>
                  </div>
                </div>
              </div>

              {/* Documents & Notice Board */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-[#0f0f1a] border border-white/5 p-6 rounded-2xl">
                  <h3 className="text-lg font-bold mb-4">Recent Department Circulars</h3>
                  <div className="space-y-4">
                    {stats.announcements.length === 0 ? (
                      <p className="text-gray-500 text-sm">No circulars posted yet.</p>
                    ) : (
                      stats.announcements.map((item) => (
                        <div key={item._id} className="border-l-2 border-indigo-500 pl-4 py-1">
                          <h4 className="font-semibold text-sm">{item.title}</h4>
                          <p className="text-xs text-gray-400 mt-1 line-clamp-2">{item.content}</p>
                          <span className="text-[10px] text-gray-600 block mt-1">{new Date(item.createdAt).toLocaleDateString()}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="bg-[#0f0f1a] border border-white/5 p-6 rounded-2xl">
                  <h3 className="text-lg font-bold mb-4">Latest Study Materials</h3>
                  <div className="space-y-3">
                    {stats.recentDocuments.length === 0 ? (
                      <p className="text-gray-500 text-sm">No documents uploaded yet.</p>
                    ) : (
                      stats.recentDocuments.map((doc) => (
                        <div key={doc._id} className="flex justify-between items-center bg-white/5 p-3 rounded-xl border border-white/5 hover:border-indigo-500/10 transition">
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-indigo-500/10 rounded-lg text-indigo-400 text-xs font-bold uppercase">{doc.type}</div>
                            <div>
                              <h4 className="font-semibold text-sm truncate max-w-xs">{doc.title}</h4>
                              <p className="text-xs text-gray-500">Uploaded by: {doc.uploadedBy?.name}</p>
                            </div>
                          </div>
                          <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold border capitalize ${
                            doc.status === "approved" ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-yellow-500/10 text-yellow-400 border-yellow-500/20"
                          }`}>{doc.status}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: FACULTY MANAGER */}
          {activeTab === "faculty" && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex justify-between items-center border-b border-white/5 pb-4">
                <h3 className="text-xl font-bold">Faculty Roster</h3>
                <button 
                  onClick={() => setShowAddFaculty(true)}
                  className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl text-sm font-semibold transition"
                >
                  <Plus className="h-4 w-4" />
                  Add Faculty Member
                </button>
              </div>

              {loadingFaculty ? (
                <div className="text-center py-10 text-gray-400">Loading roster...</div>
              ) : (
                <div className="overflow-x-auto rounded-2xl border border-white/5 bg-[#0f0f1a] backdrop-blur-md">
                  <table className="w-full border-collapse text-left text-sm text-gray-300">
                    <thead className="bg-white/5 text-xs font-bold uppercase text-gray-400">
                      <tr>
                        <th className="px-6 py-4">Name</th>
                        <th className="px-6 py-4">Email</th>
                        <th className="px-6 py-4">Assigned Subjects</th>
                        <th className="px-6 py-4 text-center">Workload Hours/Wk</th>
                        <th className="px-6 py-4 text-center">Status</th>
                        <th className="px-6 py-4 text-center">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {faculty.map((fac) => (
                        <tr key={fac._id} className="hover:bg-white/5 transition duration-150">
                          <td className="px-6 py-4 font-semibold text-white">{fac.name}</td>
                          <td className="px-6 py-4 text-gray-400">{fac.email}</td>
                          <td className="px-6 py-4 text-xs font-medium text-indigo-400">
                            {fac.assignedSubjects?.join(", ") || "None assigned"}
                          </td>
                          <td className="px-6 py-4 text-center text-gray-400 font-bold">{fac.workloadHours || 0} hrs</td>
                          <td className="px-6 py-4 text-center">
                            <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                              fac.isActive ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"
                            }`}>{fac.isActive ? "Active" : "Suspended"}</span>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <button 
                              onClick={() => handleToggleFaculty(fac._id, fac.isActive)}
                              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${
                                fac.isActive ? "bg-red-500/10 hover:bg-red-500/20 text-red-400" : "bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400"
                              }`}
                            >
                              {fac.isActive ? "Deactivate" : "Activate"}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Add Faculty Modal */}
              {showAddFaculty && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center px-4">
                  <div className="w-full max-w-md bg-[#0f0f1a] border border-white/5 rounded-2xl p-6 shadow-2xl animate-fadeIn">
                    <h3 className="text-xl font-bold mb-4">Register Faculty</h3>
                    <form onSubmit={handleAddFaculty} className="space-y-4">
                      <div>
                        <label className="block text-xs text-gray-400 uppercase tracking-wider mb-2">Full Name</label>
                        <input 
                          type="text" 
                          required
                          value={newFaculty.name}
                          onChange={(e) => setNewFaculty({...newFaculty, name: e.target.value})}
                          className="w-full bg-[#07070f] border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition"
                          placeholder="Dr. Karan"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-400 uppercase tracking-wider mb-2">Email Address</label>
                        <input 
                          type="email" 
                          required
                          value={newFaculty.email}
                          onChange={(e) => setNewFaculty({...newFaculty, email: e.target.value})}
                          className="w-full bg-[#07070f] border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition"
                          placeholder="karan@university.edu"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-400 uppercase tracking-wider mb-2">Default Password</label>
                        <input 
                          type="password" 
                          required
                          value={newFaculty.password}
                          onChange={(e) => setNewFaculty({...newFaculty, password: e.target.value})}
                          className="w-full bg-[#07070f] border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition"
                          placeholder="Password123"
                        />
                      </div>
                      <div className="flex gap-3 justify-end pt-4">
                        <button 
                          type="button" 
                          onClick={() => setShowAddFaculty(false)}
                          className="px-4 py-2 text-sm bg-white/5 hover:bg-white/10 rounded-xl transition"
                        >
                          Cancel
                        </button>
                        <button 
                          type="submit" 
                          className="px-4 py-2 text-sm bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-bold transition"
                        >
                          Save User
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: STUDENT TRACKER */}
          {activeTab === "students" && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex justify-between items-center border-b border-white/5 pb-4">
                <h3 className="text-xl font-bold">Students Database</h3>
                <button 
                  onClick={() => handleDownloadReport("student", "csv")}
                  className="flex items-center gap-1.5 px-4 py-2 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/20 rounded-xl text-sm font-semibold transition"
                >
                  <Download className="h-4 w-4" />
                  Export CSV Report
                </button>
              </div>

              {loadingStudents ? (
                <div className="text-center py-10 text-gray-400">Loading student profiles...</div>
              ) : (
                <div className="overflow-x-auto rounded-2xl border border-white/5 bg-[#0f0f1a] backdrop-blur-md">
                  <table className="w-full border-collapse text-left text-sm text-gray-300">
                    <thead className="bg-white/5 text-xs font-bold uppercase text-gray-400">
                      <tr>
                        <th className="px-6 py-4">Name</th>
                        <th className="px-6 py-4">Email</th>
                        <th className="px-6 py-4 text-center">Semester</th>
                        <th className="px-6 py-4 text-center">Attendance Avg</th>
                        <th className="px-6 py-4 text-center">CGPA</th>
                        <th className="px-6 py-4 text-center">AI Questions Count</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {students.map((stud) => (
                        <tr key={stud._id} className="hover:bg-white/5 transition duration-150">
                          <td className="px-6 py-4 font-semibold text-white">{stud.name}</td>
                          <td className="px-6 py-4 text-gray-400">{stud.email}</td>
                          <td className="px-6 py-4 text-center text-indigo-300 font-bold">Sem {stud.semester || 1}</td>
                          <td className="px-6 py-4 text-center">
                            <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                              stud.attendanceRate >= 75 ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"
                            }`}>{stud.attendanceRate}%</span>
                          </td>
                          <td className="px-6 py-4 text-center font-bold text-indigo-400">{stud.cgpa}</td>
                          <td className="px-6 py-4 text-center text-gray-400">{stud.aiQueriesCount}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: PENDING APPROVALS */}
          {activeTab === "approvals" && (
            <div className="space-y-6 animate-fadeIn">
              <div className="border-b border-white/5 pb-4">
                <h3 className="text-xl font-bold">Document Verification Workspace</h3>
                <p className="text-xs text-gray-500 mt-1">Review study notes and syllabus uploads from faculty before indexing to vector DB.</p>
              </div>

              {loadingDocs ? (
                <div className="text-center py-10 text-gray-400">Loading uploads...</div>
              ) : documents.length === 0 ? (
                <div className="bg-[#0f0f1a] border border-white/5 rounded-2xl p-10 text-center text-gray-500 flex flex-col items-center justify-center">
                  <CheckCircle2 className="h-10 w-10 text-emerald-400/30 mb-3" />
                  <p className="font-bold text-white text-base">All clear!</p>
                  <p className="text-xs text-gray-400 mt-1">No pending documents waiting for departmental approval.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {documents.map((doc) => (
                    <div key={doc._id} className="bg-[#0f0f1a] border border-white/5 p-6 rounded-2xl flex flex-col justify-between hover:border-indigo-500/15 transition duration-150">
                      <div className="space-y-3">
                        <div className="flex justify-between items-start gap-2">
                          <span className="text-[10px] px-2.5 py-0.5 bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 rounded-full font-bold uppercase">{doc.type}</span>
                          <span className="text-xs text-gray-500 font-bold capitalize">Category: {doc.category}</span>
                        </div>
                        <h4 className="font-bold text-lg text-white leading-tight">{doc.title}</h4>
                        <p className="text-xs text-gray-400 line-clamp-3">{doc.description || "No description provided."}</p>
                        <div className="text-xs text-gray-500 bg-white/5 p-3 rounded-xl flex flex-col gap-1">
                          <p><strong>Uploaded by:</strong> {doc.uploadedBy?.name}</p>
                          <p><strong>Subject / Semester:</strong> {doc.subject || "N/A"} (Sem {doc.semester || 1})</p>
                          <p><strong>File Size:</strong> {(doc.fileSize / 1024 / 1024).toFixed(2)} MB</p>
                        </div>
                      </div>
                      <div className="flex gap-3 justify-end pt-5 border-t border-white/5 mt-5">
                        <button 
                          onClick={() => {
                            setRejectingDocId(doc._id);
                            setRejectionReason("");
                          }}
                          className="flex items-center gap-1 px-4 py-2 text-xs bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded-xl transition"
                        >
                          <XCircle className="h-4.5 w-4.5" />
                          Reject
                        </button>
                        <a 
                          href={doc.url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 px-4 py-2 text-xs bg-white/5 hover:bg-white/10 rounded-xl transition"
                        >
                          Download & Review
                        </a>
                        <button 
                          onClick={() => handleApproveDoc(doc._id)}
                          className="flex items-center gap-1 px-4 py-2 text-xs bg-emerald-500 hover:bg-emerald-400 text-[#07070f] font-bold rounded-xl transition"
                        >
                          <CheckCircle2 className="h-4.5 w-4.5" />
                          Approve
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Rejection Modal */}
              {rejectingDocId && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center px-4">
                  <div className="w-full max-w-md bg-[#0f0f1a] border border-white/5 rounded-2xl p-6 shadow-2xl animate-fadeIn">
                    <h3 className="text-xl font-bold mb-2">Reject Document</h3>
                    <p className="text-xs text-gray-500 mb-4">Please provide a reason to help the faculty resolve the issue.</p>
                    <form onSubmit={handleRejectDoc} className="space-y-4">
                      <div>
                        <textarea 
                          required
                          value={rejectionReason}
                          onChange={(e) => setRejectionReason(e.target.value)}
                          className="w-full bg-[#07070f] border border-white/10 rounded-xl p-3 text-sm focus:outline-none focus:border-indigo-500 transition min-h-24"
                          placeholder="Ex: Exceeds chapter scope or contains incorrect timestamps..."
                        />
                      </div>
                      <div className="flex gap-3 justify-end">
                        <button 
                          type="button" 
                          onClick={() => setRejectingDocId(null)}
                          className="px-4 py-2 text-sm bg-white/5 hover:bg-white/10 rounded-xl transition"
                        >
                          Cancel
                        </button>
                        <button 
                          type="submit" 
                          className="px-4 py-2 text-sm bg-red-600 hover:bg-red-500 text-white rounded-xl font-bold transition"
                        >
                          Confirm Rejection
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 5: ACADEMICS & NOTICE BOARD */}
          {activeTab === "academics" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fadeIn">
              
              {/* Left Column: Forms and announcement builder */}
              <div className="bg-[#0f0f1a] border border-white/5 p-6 rounded-2xl space-y-6">
                <div>
                  <h3 className="text-lg font-bold">Department Announcement</h3>
                  <p className="text-xs text-gray-500 mt-1">Broadcast real-time notice or circular notifications to courses.</p>
                </div>
                <form onSubmit={handlePublishNotice} className="space-y-4">
                  <div>
                    <label className="block text-xs text-gray-400 uppercase tracking-wider mb-2">Circular Title</label>
                    <input 
                      type="text" 
                      required
                      value={notice.title}
                      onChange={(e) => setNotice({...notice, title: e.target.value})}
                      className="w-full bg-[#07070f] border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition"
                      placeholder="Midterm Exam Schedules"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 uppercase tracking-wider mb-2">Category</label>
                    <select 
                      value={notice.category}
                      onChange={(e) => setNotice({...notice, category: e.target.value})}
                      className="w-full bg-[#07070f] border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition"
                    >
                      <option value="notice">General Notice</option>
                      <option value="circular">Department Circular</option>
                      <option value="emergency_alert">Emergency Alert ⚠️</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 uppercase tracking-wider mb-2">Circular Content</label>
                    <textarea 
                      required
                      value={notice.content}
                      onChange={(e) => setNotice({...notice, content: e.target.value})}
                      className="w-full bg-[#07070f] border border-white/10 rounded-xl p-3 text-sm focus:outline-none focus:border-indigo-500 transition min-h-28"
                      placeholder="Details of schedules, classrooms or room locations..."
                    />
                  </div>
                  <button 
                    type="submit" 
                    className="w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl font-bold shadow-lg shadow-indigo-600/10 transition duration-150 flex items-center justify-center gap-2"
                  >
                    <Send className="h-4.5 w-4.5" />
                    Publish Circular
                  </button>
                </form>
              </div>

              {/* Right Columns: Academics lists */}
              <div className="lg:col-span-2 space-y-6">
                
                {/* Courses block */}
                <div className="bg-[#0f0f1a] border border-white/5 p-6 rounded-2xl">
                  <div className="flex justify-between items-center border-b border-white/5 pb-4 mb-4">
                    <h3 className="text-lg font-bold">Academic Courses</h3>
                    <button 
                      onClick={() => setShowAddCourse(true)}
                      className="flex items-center gap-1 px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-xs font-semibold transition"
                    >
                      <Plus className="h-4 w-4" />
                      Add Course
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {academicData.courses.length === 0 ? (
                      <p className="text-gray-500 text-xs">No courses registered.</p>
                    ) : (
                      academicData.courses.map((course) => (
                        <div key={course._id} className="bg-white/5 border border-white/5 p-4 rounded-xl">
                          <h4 className="font-bold text-sm text-white">{course.name}</h4>
                          <div className="flex justify-between text-xs text-gray-500 mt-2">
                            <span>Code: {course.code}</span>
                            <span>{course.semestersCount} Semesters</span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Subjects block */}
                <div className="bg-[#0f0f1a] border border-white/5 p-6 rounded-2xl">
                  <div className="flex justify-between items-center border-b border-white/5 pb-4 mb-4">
                    <h3 className="text-lg font-bold">Academic Subjects</h3>
                    <button 
                      onClick={() => setShowAddSubject(true)}
                      className="flex items-center gap-1 px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-xs font-semibold transition"
                    >
                      <Plus className="h-4 w-4" />
                      Add Subject
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {academicData.subjects.length === 0 ? (
                      <p className="text-gray-500 text-xs">No subjects registered.</p>
                    ) : (
                      academicData.subjects.map((sub) => (
                        <div key={sub._id} className="bg-white/5 border border-white/5 p-4 rounded-xl flex justify-between items-start">
                          <div>
                            <h4 className="font-bold text-sm text-white">{sub.name}</h4>
                            <p className="text-xs text-gray-500 mt-1">Course: {sub.course?.name || "N/A"}</p>
                          </div>
                          <span className="text-[10px] px-2 py-0.5 bg-indigo-500/10 text-indigo-300 rounded font-semibold">Sem {sub.semester}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

              </div>

              {/* Modals Course & Subject */}
              {showAddCourse && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center px-4">
                  <div className="w-full max-w-md bg-[#0f0f1a] border border-white/5 rounded-2xl p-6 shadow-2xl animate-fadeIn">
                    <h3 className="text-xl font-bold mb-4">Add Department Course</h3>
                    <form onSubmit={handleAddCourse} className="space-y-4">
                      <div>
                        <label className="block text-xs text-gray-400 uppercase tracking-wider mb-2">Course Name</label>
                        <input 
                          type="text" required
                          value={newCourse.name}
                          onChange={(e) => setNewCourse({...newCourse, name: e.target.value})}
                          className="w-full bg-[#07070f] border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition"
                          placeholder="Bachelor of Technology"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-400 uppercase tracking-wider mb-2">Course Code</label>
                        <input 
                          type="text" required
                          value={newCourse.code}
                          onChange={(e) => setNewCourse({...newCourse, code: e.target.value})}
                          className="w-full bg-[#07070f] border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition"
                          placeholder="BTECH"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-400 uppercase tracking-wider mb-2">Semesters Count</label>
                        <input 
                          type="number" required min={1} max={10}
                          value={newCourse.semestersCount}
                          onChange={(e) => setNewCourse({...newCourse, semestersCount: parseInt(e.target.value)})}
                          className="w-full bg-[#07070f] border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition"
                        />
                      </div>
                      <div className="flex gap-3 justify-end pt-4">
                        <button type="button" onClick={() => setShowAddCourse(false)} className="px-4 py-2 text-sm bg-white/5 hover:bg-white/10 rounded-xl">Cancel</button>
                        <button type="submit" className="px-4 py-2 text-sm bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-bold">Save Course</button>
                      </div>
                    </form>
                  </div>
                </div>
              )}

              {showAddSubject && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center px-4">
                  <div className="w-full max-w-md bg-[#0f0f1a] border border-white/5 rounded-2xl p-6 shadow-2xl animate-fadeIn">
                    <h3 className="text-xl font-bold mb-4">Add Academic Subject</h3>
                    <form onSubmit={handleAddSubject} className="space-y-4">
                      <div>
                        <label className="block text-xs text-gray-400 uppercase tracking-wider mb-2">Subject Name</label>
                        <input 
                          type="text" required
                          value={newSubject.name}
                          onChange={(e) => setNewSubject({...newSubject, name: e.target.value})}
                          className="w-full bg-[#07070f] border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition"
                          placeholder="Computer Networks"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-400 uppercase tracking-wider mb-2">Subject Code</label>
                        <input 
                          type="text" required
                          value={newSubject.code}
                          onChange={(e) => setNewSubject({...newSubject, code: e.target.value})}
                          className="w-full bg-[#07070f] border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition"
                          placeholder="CS-302"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-400 uppercase tracking-wider mb-2">Associate Course</label>
                        <select 
                          required
                          value={newSubject.course}
                          onChange={(e) => setNewSubject({...newSubject, course: e.target.value})}
                          className="w-full bg-[#07070f] border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition"
                        >
                          <option value="">Select Course...</option>
                          {academicData.courses.map(c => (
                            <option key={c._id} value={c._id}>{c.name}</option>
                          ))}
                        </select>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs text-gray-400 uppercase tracking-wider mb-2">Semester</label>
                          <input 
                            type="number" required min={1} max={10}
                            value={newSubject.semester}
                            onChange={(e) => setNewSubject({...newSubject, semester: parseInt(e.target.value)})}
                            className="w-full bg-[#07070f] border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-gray-400 uppercase tracking-wider mb-2">Credits</label>
                          <input 
                            type="number" required min={1} max={6}
                            value={newSubject.credits}
                            onChange={(e) => setNewSubject({...newSubject, credits: parseInt(e.target.value)})}
                            className="w-full bg-[#07070f] border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none"
                          />
                        </div>
                      </div>
                      <div className="flex gap-3 justify-end pt-4">
                        <button type="button" onClick={() => setShowAddSubject(false)} className="px-4 py-2 text-sm bg-white/5 hover:bg-white/10 rounded-xl">Cancel</button>
                        <button type="submit" className="px-4 py-2 text-sm bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-bold">Save Subject</button>
                      </div>
                    </form>
                  </div>
                </div>
              )}

            </div>
          )}

          {/* TAB 6: AI VECTOR DB STATUS */}
          {activeTab === "ai" && aiStatus && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex justify-between items-center border-b border-white/5 pb-4">
                <div>
                  <h3 className="text-xl font-bold">Vector Database Control Panel</h3>
                  <p className="text-xs text-gray-500">Monitor collections, trace confidence levels, and manually trigger model re-indexes.</p>
                </div>
                <button 
                  onClick={handleReindex}
                  className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl text-sm font-semibold transition"
                >
                  <RefreshCw className="h-4 w-4" />
                  Full Department Re-index
                </button>
              </div>

              {/* Status metrics */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-[#0f0f1a] border border-white/5 p-6 rounded-2xl flex flex-col justify-between">
                  <span className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Indexed Documents</span>
                  <div className="flex justify-between items-end mt-4">
                    <h4 className="text-4xl font-extrabold">{aiStatus.status.totalDocuments}</h4>
                    <span className="text-xs text-indigo-400 font-bold">Chunks: {aiStatus.status.totalChunks}</span>
                  </div>
                </div>
                <div className="bg-[#0f0f1a] border border-white/5 p-6 rounded-2xl flex flex-col justify-between">
                  <span className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Embedding Engine</span>
                  <div className="mt-4">
                    <p className="text-sm font-bold text-white">{aiStatus.status.embeddingModel}</p>
                    <p className="text-xs text-gray-500 mt-1">Dimensions: {aiStatus.status.dimension}</p>
                  </div>
                </div>
                <div className="bg-[#0f0f1a] border border-white/5 p-6 rounded-2xl flex flex-col justify-between">
                  <span className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Service Engine</span>
                  <div className="mt-4">
                    <p className="text-sm font-bold text-emerald-400 flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
                      Active Connected
                    </p>
                    <p className="text-xs text-gray-500 mt-1">Provider: {aiStatus.status.provider}</p>
                  </div>
                </div>
              </div>

              {/* Retrieval logs */}
              <div className="bg-[#0f0f1a] border border-white/5 p-6 rounded-2xl">
                <h3 className="text-lg font-bold mb-4">Real-time Semantic Retrieval Logs</h3>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-sm text-gray-300">
                    <thead className="bg-white/5 text-xs font-bold uppercase text-gray-400">
                      <tr>
                        <th className="px-6 py-4">Query Search</th>
                        <th className="px-6 py-4 text-center">Chunks Retrieved</th>
                        <th className="px-6 py-4 text-center">Confidence Rating</th>
                        <th className="px-6 py-4 text-center">Engine Latency</th>
                        <th className="px-6 py-4">Timestamp</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {aiStatus.logs.map((log, index) => (
                        <tr key={index} className="hover:bg-white/5 transition">
                          <td className="px-6 py-4 font-semibold text-white truncate max-w-xs">{log.query}</td>
                          <td className="px-6 py-4 text-center">{log.chunksRetrieved}</td>
                          <td className="px-6 py-4 text-center font-bold text-indigo-400">{log.confidence}%</td>
                          <td className="px-6 py-4 text-center text-gray-400">{log.timeMs}ms</td>
                          <td className="px-6 py-4 text-gray-500 text-xs">{new Date(log.date).toLocaleTimeString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 7: REPORT CENTER */}
          {activeTab === "reports" && (
            <div className="space-y-6 animate-fadeIn">
              <div className="border-b border-white/5 pb-4">
                <h3 className="text-xl font-bold">Department Reports Hub</h3>
                <p className="text-xs text-gray-500">Generate, compile, and download formal data spreadsheets.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  { title: "Student Roster Export", desc: "Download full student academic information list.", type: "student" },
                  { title: "Faculty Workloads", desc: "Download departmental teacher subject allocations and status.", type: "faculty" },
                  { title: "Department Course Summary", desc: "Get structural courses and registered subjects overview report.", type: "default" },
                ].map((rep, index) => (
                  <div key={index} className="bg-[#0f0f1a] border border-white/5 p-6 rounded-2xl flex flex-col justify-between hover:border-indigo-500/10 transition">
                    <div>
                      <h4 className="font-bold text-base text-white">{rep.title}</h4>
                      <p className="text-xs text-gray-400 mt-2">{rep.desc}</p>
                    </div>
                    <div className="flex gap-3 justify-end pt-5 border-t border-white/5 mt-5">
                      <button 
                        onClick={() => handleDownloadReport(rep.type, "csv")}
                        className="flex items-center gap-1 px-4 py-2 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/20 rounded-xl text-xs font-semibold transition"
                      >
                        <Download className="h-4 w-4" />
                        Download CSV
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 8: DEPARTMENT SETTINGS */}
          {activeTab === "settings" && (
            <div className="bg-[#0f0f1a] border border-white/5 p-6 rounded-2xl animate-fadeIn max-w-2xl mx-auto">
              <h3 className="text-xl font-bold border-b border-white/5 pb-4 mb-6">Department Settings</h3>
              <form onSubmit={handleUpdateSettings} className="space-y-5">
                <div>
                  <label className="block text-xs text-gray-400 uppercase tracking-wider mb-2">Department Display Name</label>
                  <input 
                    type="text" required
                    value={deptSettings.name}
                    onChange={(e) => setDeptSettings({...deptSettings, name: e.target.value})}
                    className="w-full bg-[#07070f] border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 uppercase tracking-wider mb-2">About / Description</label>
                  <textarea 
                    value={deptSettings.description}
                    onChange={(e) => setDeptSettings({...deptSettings, description: e.target.value})}
                    className="w-full bg-[#07070f] border border-white/10 rounded-xl p-3 text-sm focus:outline-none focus:border-indigo-500 transition min-h-24"
                  />
                </div>
                
                <div className="border-t border-white/5 pt-4 space-y-4">
                  <h4 className="font-bold text-sm">Upload & Policy Constraints</h4>
                  <div className="flex justify-between items-center">
                    <div>
                      <h5 className="text-sm font-semibold">Allow Student Uploads</h5>
                      <p className="text-xs text-gray-500">Permit student accounts to upload study group materials.</p>
                    </div>
                    <input 
                      type="checkbox"
                      checked={deptSettings.settings?.allowStudentUpload || false}
                      onChange={(e) => setDeptSettings({
                        ...deptSettings, 
                        settings: { ...deptSettings.settings, allowStudentUpload: e.target.checked }
                      })}
                      className="h-5 w-5 bg-indigo-500 rounded border-white/15"
                    />
                  </div>

                  <div className="flex justify-between items-center">
                    <div>
                      <h5 className="text-sm font-semibold">Enforce Approval Pipeline</h5>
                      <p className="text-xs text-gray-500">HOD authorization required before documents index to AI vector DB.</p>
                    </div>
                    <input 
                      type="checkbox"
                      checked={deptSettings.settings?.requireDocumentApproval || false}
                      onChange={(e) => setDeptSettings({
                        ...deptSettings, 
                        settings: { ...deptSettings.settings, requireDocumentApproval: e.target.checked }
                      })}
                      className="h-5 w-5 bg-indigo-500 rounded border-white/15"
                    />
                  </div>
                </div>

                <div className="pt-4 flex justify-end">
                  <button 
                    type="submit" 
                    className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold rounded-xl shadow-lg transition"
                  >
                    Save Configuration
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB 9: AUDIT LOGS */}
          {activeTab === "audit" && (
            <div className="space-y-6 animate-fadeIn">
              <div className="border-b border-white/5 pb-4">
                <h3 className="text-xl font-bold">Audit & History Logs</h3>
                <p className="text-xs text-gray-500">Immutable trace sequence of actions in the department workspace.</p>
              </div>

              <div className="space-y-4">
                {auditLogs.length === 0 ? (
                  <p className="text-gray-500 text-center py-10">No audit logs recorded for your department.</p>
                ) : (
                  auditLogs.map((log) => (
                    <div key={log._id} className="bg-[#0f0f1a] border border-white/5 p-4 rounded-xl flex justify-between items-center hover:bg-white/5 transition">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider">{log.action}</span>
                          <span className="text-[10px] px-2 py-0.5 bg-white/5 border border-white/5 text-gray-500 rounded-full font-bold uppercase">{log.userRole}</span>
                        </div>
                        <p className="text-sm font-semibold">{log.userEmail}</p>
                        {log.details && (
                          <p className="text-xs text-gray-400">Resource: {log.resource} ({log.resourceId})</p>
                        )}
                      </div>
                      <span className="text-[10px] text-gray-600">{new Date(log.createdAt).toLocaleString()}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

        </div>
      )}
    </div>
  );
}
