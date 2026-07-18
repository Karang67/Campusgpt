import React, { useState, useRef, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import {
  Search, X, FileText, BookOpen, Filter, Clock, Star,
  ArrowUpRight, Sparkles, TrendingUp, ChevronRight, RefreshCw,
  Tag, Building2, Calendar, Download, Eye,
} from "lucide-react";

// ─── Mock search data ─────────────────────────────────────────────────────────
const MOCK_RESULTS = [
  { id: "1", title: "Operating Systems — Unit 3: Process Scheduling", type: "notes", department: "Computer Science", subject: "OS", uploadedBy: "Prof. Meera Nair", date: "2025-01-10", views: 342, tags: ["scheduling", "processes", "OS"], preview: "This unit covers various process scheduling algorithms including FCFS, SJF, Priority Scheduling, and Round Robin. Each algorithm is analyzed for throughput, waiting time, and response time..." },
  { id: "2", title: "Data Structures — B.Tech Sem 3 Exam Syllabus 2025", type: "syllabus", department: "Computer Science", subject: "DS", uploadedBy: "Admin", date: "2025-01-08", views: 891, tags: ["exam", "syllabus", "2025"], preview: "Complete exam syllabus for Data Structures covering Arrays, Linked Lists, Stacks, Queues, Trees, Graphs, Sorting and Searching Algorithms..." },
  { id: "3", title: "DBMS Lab Manual — Experiment 1 to 12", type: "lab", department: "Computer Science", subject: "DBMS", uploadedBy: "Prof. Rahul Singh", date: "2025-01-05", views: 567, tags: ["lab", "SQL", "DBMS"], preview: "Comprehensive lab manual for Database Management Systems. Covers SQL fundamentals, DDL, DML, DCL commands, Normalization, and ER diagram design..." },
  { id: "4", title: "Computer Networks — TCP/IP Reference Notes", type: "notes", department: "Computer Science", subject: "CN", uploadedBy: "Prof. Anjali Gupta", date: "2024-12-28", views: 423, tags: ["networking", "TCP", "IP"], preview: "Detailed reference notes on TCP/IP protocol suite, OSI model, network layers, IP addressing, subnetting, and routing protocols..." },
  { id: "5", title: "Machine Learning — Module 2: Supervised Learning", type: "notes", department: "Computer Science", subject: "ML", uploadedBy: "Prof. Vikram Das", date: "2024-12-20", views: 298, tags: ["machine learning", "supervised", "algorithms"], preview: "Covers supervised learning algorithms including Linear Regression, Logistic Regression, Decision Trees, Random Forests, and SVM with practical examples..." },
  { id: "6", title: "Mathematics — Fourier Transform Practice Problems", type: "assignment", department: "Mathematics", subject: "M3", uploadedBy: "Prof. Sunita Pillai", date: "2024-12-15", views: 187, tags: ["math", "fourier", "practice"], preview: "Set of 50 practice problems on Fourier Series and Fourier Transform with step-by-step solutions and important theorems..." },
];

const TRENDING = ["Operating Systems", "DBMS Notes", "Exam Syllabus 2025", "Data Structures", "Machine Learning", "CN Lab Manual", "ML Algorithms", "Python Notes"];

const RECENT_SEARCHES = ["OS scheduling algorithms", "DBMS normalization", "TCP/IP notes"];

const TYPE_CONFIG = {
  notes: { label: "Notes", color: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20" },
  syllabus: { label: "Syllabus", color: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" },
  lab: { label: "Lab Manual", color: "bg-purple-500/10 text-purple-400 border-purple-500/20" },
  assignment: { label: "Assignment", color: "bg-orange-500/10 text-orange-400 border-orange-500/20" },
  circular: { label: "Circular", color: "bg-blue-500/10 text-blue-400 border-blue-500/20" },
};

function ResultCard({ result, query }) {
  const tc = TYPE_CONFIG[result.type] || TYPE_CONFIG.notes;

  // Highlight matching text
  const highlight = (text) => {
    if (!query) return text;
    const re = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi");
    return text.split(re).map((part, i) =>
      re.test(part) ? <mark key={i} className="bg-indigo-500/30 text-indigo-200 rounded px-0.5">{part}</mark> : part
    );
  };

  return (
    <div className="group bg-[#0f0f1a] border border-white/5 hover:border-indigo-500/25 rounded-2xl p-5 transition-all duration-200 hover:shadow-lg hover:shadow-indigo-500/5">
      <div className="flex items-start gap-4">
        <div className="h-11 w-11 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
          <FileText className="h-5 w-5 text-indigo-400" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="font-semibold text-white text-sm leading-snug">{highlight(result.title)}</h3>
              <div className="flex flex-wrap items-center gap-2 mt-1.5">
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${tc.color}`}>{tc.label}</span>
                <div className="flex items-center gap-1 text-xs text-gray-500">
                  <Building2 className="h-3 w-3" />
                  {result.department}
                </div>
                <div className="flex items-center gap-1 text-xs text-gray-500">
                  <Tag className="h-3 w-3" />
                  {result.subject}
                </div>
              </div>
            </div>
            <button className="flex items-center gap-1 px-3 py-1.5 bg-indigo-600/10 border border-indigo-500/20 hover:bg-indigo-600/20 text-indigo-400 rounded-lg text-xs font-medium transition opacity-0 group-hover:opacity-100 flex-shrink-0">
              <ArrowUpRight className="h-3.5 w-3.5" />
              Open
            </button>
          </div>

          <p className="text-xs text-gray-400 mt-2 leading-relaxed line-clamp-2">
            {highlight(result.preview)}
          </p>

          <div className="flex flex-wrap gap-1.5 mt-3">
            {result.tags.map((tag) => (
              <span key={tag} className="text-[10px] bg-white/4 border border-white/8 text-gray-500 px-2 py-0.5 rounded-full hover:text-gray-300 hover:border-white/15 cursor-pointer transition">
                #{tag}
              </span>
            ))}
          </div>

          <div className="flex items-center gap-4 mt-3 text-xs text-gray-600">
            <div className="flex items-center gap-1">
              <Eye className="h-3 w-3" />
              {result.views} views
            </div>
            <div className="flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              {result.date}
            </div>
            <span className="text-gray-600">by {result.uploadedBy}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function EmptyState({ query }) {
  return (
    <div className="text-center py-20">
      <div className="h-16 w-16 rounded-2xl bg-white/3 border border-white/5 flex items-center justify-center mx-auto mb-4">
        <Search className="h-8 w-8 text-gray-600" />
      </div>
      <h3 className="font-semibold text-lg text-gray-300 mb-2">No results for "{query}"</h3>
      <p className="text-gray-500 text-sm max-w-sm mx-auto">
        Try broader terms, different keywords, or check the subject filter. The AI can still answer your questions in{" "}
        <Link to="/chat" className="text-indigo-400 hover:underline">AI Chat</Link>.
      </p>
    </div>
  );
}

import api from "../../lib/axios.js";

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [activeQuery, setActiveQuery] = useState(searchParams.get("q") || "");
  const [isSearching, setIsSearching] = useState(false);
  const [results, setResults] = useState([]);
  const [filterType, setFilterType] = useState("all");
  const [filterDept, setFilterDept] = useState("all");
  const [hasSearched, setHasSearched] = useState(!!searchParams.get("q"));
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (searchParams.get("q")) {
      setQuery(searchParams.get("q"));
      performSearch(searchParams.get("q"));
    }
  }, []);

  const performSearch = async (q) => {
    if (!q.trim()) return;
    setIsSearching(true);
    setHasSearched(true);
    setActiveQuery(q);
    setSearchParams({ q });

    try {
      const res = await api.get(`/search?q=${encodeURIComponent(q)}`);
      const apiResults = (res.data?.data?.results || []).map((d) => ({
        id: d._id,
        title: d.title,
        type: d.category || "notes",
        department: typeof d.department === "object" ? d.department?.name : (d.department || "General"),
        subject: d.course || "General",
        uploadedBy: typeof d.uploadedBy === "object" ? d.uploadedBy?.name : "Faculty",
        date: d.createdAt ? new Date(d.createdAt).toLocaleDateString("en-IN") : "Recent",
        views: d.viewCount || 12,
        tags: d.tags || ["course", "study"],
        preview: d.description || "University course study document.",
      }));
      setResults(apiResults);
    } catch {
      setResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    performSearch(query);
  };

  const filteredResults = results.filter((r) => {
    return (filterType === "all" || r.type === filterType) &&
           (filterDept === "all" || r.department === filterDept);
  });

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">
          <span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">Semantic Search</span>
        </h1>
        <p className="text-gray-400 mt-1 text-sm">Search across all documents, notes, syllabus, and circulars using AI-powered search.</p>
      </div>

      {/* Search Bar */}
      <form onSubmit={handleSubmit}>
        <div className="relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500 group-focus-within:text-indigo-400 transition" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search notes, syllabus, lab manuals, circulars..."
            className="w-full bg-[#0f0f1a] border border-white/10 focus:border-indigo-500/60 rounded-2xl pl-12 pr-28 py-4 text-base focus:outline-none transition shadow-xl shadow-black/20 text-white placeholder-gray-600"
          />
          {query && (
            <button
              type="button"
              onClick={() => { setQuery(""); setHasSearched(false); setResults([]); inputRef.current?.focus(); }}
              className="absolute right-20 top-1/2 -translate-y-1/2 p-1.5 hover:bg-white/5 rounded-lg text-gray-500 hover:text-white transition"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <button
            type="submit"
            disabled={!query.trim() || isSearching}
            className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-50 rounded-xl text-sm font-semibold transition"
          >
            {isSearching ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Search className="h-3.5 w-3.5" />}
            Search
          </button>
        </div>
      </form>

      {!hasSearched ? (
        /* Landing State */
        <div className="space-y-6">
          {/* Recent Searches */}
          {RECENT_SEARCHES.length > 0 && (
            <div className="bg-[#0f0f1a] border border-white/5 rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <Clock className="h-4 w-4 text-gray-500" />
                <p className="text-sm font-semibold text-gray-400">Recent Searches</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {RECENT_SEARCHES.map((s) => (
                  <button
                    key={s}
                    onClick={() => { setQuery(s); performSearch(s); }}
                    className="flex items-center gap-2 px-3 py-2 bg-white/4 border border-white/8 hover:bg-indigo-500/10 hover:border-indigo-500/25 text-sm text-gray-400 hover:text-white rounded-xl transition"
                  >
                    <Clock className="h-3.5 w-3.5 text-gray-600" />
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Trending */}
          <div className="bg-[#0f0f1a] border border-white/5 rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="h-4 w-4 text-indigo-400" />
              <p className="text-sm font-semibold">Trending Topics</p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {TRENDING.map((t, i) => (
                <button
                  key={t}
                  onClick={() => { setQuery(t); performSearch(t); }}
                  className="flex items-center justify-between p-3 bg-white/3 hover:bg-indigo-500/8 border border-white/5 hover:border-indigo-500/25 rounded-xl text-sm text-gray-400 hover:text-white transition group text-left"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-gray-600 w-4">#{i + 1}</span>
                    {t}
                  </div>
                  <ChevronRight className="h-3.5 w-3.5 text-gray-600 group-hover:text-indigo-400 transition" />
                </button>
              ))}
            </div>
          </div>

          {/* AI Chat CTA */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-600/20 via-purple-600/15 to-pink-600/10 border border-indigo-500/20 p-5">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center flex-shrink-0">
                <Sparkles className="h-6 w-6 text-indigo-400" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-white">Can't find what you need?</h3>
                <p className="text-sm text-gray-400 mt-0.5">Ask the AI directly — it can answer questions from any document in the knowledge base.</p>
              </div>
              <Link to="/chat" className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600/30 border border-indigo-500/30 hover:bg-indigo-600/50 text-indigo-300 rounded-xl text-sm font-medium transition flex-shrink-0">
                Open Chat <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      ) : (
        /* Results State */
        <div className="space-y-5">
          {/* Filters + Count */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <p className="text-sm text-gray-400">
              {isSearching ? (
                <span className="flex items-center gap-2"><RefreshCw className="h-4 w-4 animate-spin" /> Searching...</span>
              ) : (
                <>Found <span className="font-bold text-white">{filteredResults.length}</span> results for <span className="text-indigo-400">"{activeQuery}"</span></>
              )}
            </p>
            <div className="flex gap-2">
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="bg-[#0f0f1a] border border-white/8 rounded-xl px-3 py-2 text-xs text-gray-300 focus:outline-none focus:border-indigo-500 transition"
              >
                <option value="all">All Types</option>
                {Object.entries(TYPE_CONFIG).map(([k, v]) => (
                  <option key={k} value={k}>{v.label}</option>
                ))}
              </select>
              <select
                value={filterDept}
                onChange={(e) => setFilterDept(e.target.value)}
                className="bg-[#0f0f1a] border border-white/8 rounded-xl px-3 py-2 text-xs text-gray-300 focus:outline-none focus:border-indigo-500 transition"
              >
                <option value="all">All Departments</option>
                <option value="Computer Science">Computer Science</option>
                <option value="Electronics">Electronics</option>
                <option value="Mechanical">Mechanical</option>
                <option value="Mathematics">Mathematics</option>
              </select>
            </div>
          </div>

          {/* Results */}
          {!isSearching && (
            <>
              {filteredResults.length === 0 ? (
                <EmptyState query={activeQuery} />
              ) : (
                <div className="space-y-3">
                  {filteredResults.map((r) => (
                    <ResultCard key={r.id} result={r} query={activeQuery} />
                  ))}
                </div>
              )}
            </>
          )}

          {/* AI Answer Suggestion */}
          {!isSearching && filteredResults.length > 0 && (
            <div className="flex items-center justify-between p-4 bg-indigo-500/5 border border-indigo-500/15 rounded-xl">
              <div className="flex items-center gap-3">
                <Sparkles className="h-4 w-4 text-indigo-400" />
                <p className="text-sm text-gray-300">Want a comprehensive AI answer about "<span className="text-indigo-400">{activeQuery}</span>"?</p>
              </div>
              <Link to={`/chat?q=${encodeURIComponent(activeQuery)}`} className="text-xs text-indigo-400 hover:text-indigo-300 font-medium transition flex items-center gap-1">
                Ask AI <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
