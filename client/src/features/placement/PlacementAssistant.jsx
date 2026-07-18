import React, { useState, useRef } from "react";
import { GraduationCap, Upload, Brain, Star, AlertTriangle, CheckCircle, X, Loader2, FileText, Target, Lightbulb, BookOpen } from "lucide-react";
import { aiApi } from "../../services/api.js";
import toast from "react-hot-toast";

function ScoreRing({ score, label, color = "indigo" }) {
  const r = 36;
  const circ = 2 * Math.PI * r;
  const stroke = (score / 100) * circ;
  const colorMap = { indigo: "#6366f1", emerald: "#10b981", amber: "#f59e0b", red: "#ef4444" };
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative h-24 w-24">
        <svg className="transform -rotate-90" width="96" height="96">
          <circle cx="48" cy="48" r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
          <circle
            cx="48" cy="48" r={r} fill="none"
            stroke={colorMap[color] || colorMap.indigo}
            strokeWidth="8"
            strokeDasharray={`${stroke} ${circ}`}
            strokeLinecap="round"
            style={{ transition: "stroke-dasharray 1s ease" }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xl font-extrabold">{score}</span>
        </div>
      </div>
      <p className="text-xs text-gray-400">{label}</p>
    </div>
  );
}

export default function PlacementAssistant() {
  const [mode, setMode] = useState("home"); // home | upload | results
  const [isLoading, setIsLoading] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [resumeText, setResumeText] = useState("");
  const [targetRole, setTargetRole] = useState("Software Engineer");
  const [selectedFile, setSelectedFile] = useState(null);
  const [jobDesc, setJobDesc] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef(null);

  const handleFile = async (file) => {
    if (!file) return;
    setSelectedFile(file);
    toast.success(`Selected file: ${file.name}`);

    // If it's a text file, attempt to read into textarea for preview
    if (file.type === "text/plain" || file.name.endsWith(".txt")) {
      const reader = new FileReader();
      reader.onload = (e) => setResumeText(e.target.result || "");
      reader.readAsText(file);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedFile && !resumeText.trim()) {
      toast.error("Please upload a PDF, DOCX, DOC, or TXT file, or paste your resume text");
      return;
    }
    setIsLoading(true);
    try {
      let res;
      if (selectedFile) {
        const formData = new FormData();
        formData.append("resume", selectedFile);
        formData.append("targetRole", targetRole);
        if (jobDesc) formData.append("jobDescription", jobDesc);
        if (resumeText) formData.append("resumeText", resumeText);
        res = await aiApi.analyzeResume(formData);
      } else {
        res = await aiApi.analyzeResume({
          resumeText,
          targetRole,
          jobDescription: jobDesc,
        });
      }
      setAnalysis(res.data.data.analysis);
      setMode("results");
    } catch (err) {
      toast.error("Analysis failed: " + (err.response?.data?.message || err.message));
    } finally {
      setIsLoading(false);
    }
  };

  const features = [
    { icon: Target, title: "ATS Score", desc: "Check how well your resume passes automated screening systems." },
    { icon: Brain, title: "AI Analysis", desc: "Get skill gap analysis, keyword matching, and improvement tips." },
    { icon: BookOpen, title: "Interview Prep", desc: "Role-specific interview questions generated from your profile." },
    { icon: Lightbulb, title: "Recommendations", desc: "Actionable improvements to boost your resume score." },
  ];

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div>
        <h2 className="text-3xl font-extrabold tracking-tight flex items-center gap-3">
          <GraduationCap className="h-8 w-8 text-emerald-400" />
          Placement Assistant
        </h2>
        <p className="text-gray-400 mt-1">AI-powered resume analysis, ATS scoring, and interview preparation</p>
      </div>

      {mode === "home" && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="bg-[#0f0f1a] border border-white/5 rounded-2xl p-5">
                  <Icon className="h-6 w-6 text-emerald-400 mb-3" />
                  <h3 className="font-bold text-sm mb-1">{f.title}</h3>
                  <p className="text-xs text-gray-400">{f.desc}</p>
                </div>
              );
            })}
          </div>

          <div className="bg-[#0f0f1a] border border-white/8 rounded-2xl p-6 space-y-5">
            <h3 className="font-bold flex items-center gap-2">
              <FileText className="h-5 w-5 text-emerald-400" /> Analyze Your Resume
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Target Role *</label>
                <input
                  type="text"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  className="w-full bg-[#07070f] border border-white/10 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-emerald-500 transition"
                  placeholder="e.g. Software Engineer, Data Scientist"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Job Description (optional, for better matching)</label>
              <textarea
                value={jobDesc}
                onChange={(e) => setJobDesc(e.target.value)}
                rows={3}
                className="w-full bg-[#07070f] border border-white/10 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-emerald-500 transition resize-none"
                placeholder="Paste the job description here..."
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Upload Resume File (.PDF, .DOCX, .DOC, .TXT)</label>
              
              {selectedFile ? (
                <div className="flex items-center justify-between bg-emerald-500/10 border border-emerald-500/25 rounded-xl p-3.5 mb-3">
                  <div className="flex items-center gap-3">
                    <FileText className="h-5 w-5 text-emerald-400" />
                    <div>
                      <p className="text-sm font-semibold text-emerald-300">{selectedFile.name}</p>
                      <p className="text-xs text-gray-400">{(selectedFile.size / 1024).toFixed(1)} KB</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedFile(null)}
                    className="p-1 text-gray-400 hover:text-white transition"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div
                  onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files[0]); }}
                  className={`border-2 border-dashed rounded-xl mb-3 p-5 text-center cursor-pointer transition ${dragOver ? "border-emerald-500 bg-emerald-500/5" : "border-white/10 hover:border-white/20"}`}
                  onClick={() => fileRef.current?.click()}
                >
                  <Upload className="h-7 w-7 text-emerald-400 mx-auto mb-2" />
                  <p className="text-sm font-medium text-gray-300">Drop your resume file here or click to browse</p>
                  <p className="text-xs text-gray-500 mt-1">Supports PDF, DOCX, DOC, and TXT files</p>
                  <input
                    ref={fileRef}
                    type="file"
                    accept=".pdf,.docx,.doc,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/msword,text/plain"
                    className="hidden"
                    onChange={(e) => handleFile(e.target.files[0])}
                  />
                </div>
              )}

              <div className="relative my-3">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/5" /></div>
                <div className="relative flex justify-center text-xs text-gray-500"><span className="bg-[#0f0f1a] px-2 uppercase font-semibold">Or paste text manually</span></div>
              </div>

              <textarea
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                rows={6}
                className="w-full bg-[#07070f] border border-white/10 rounded-xl px-3 py-2.5 text-sm font-mono focus:outline-none focus:border-emerald-500 transition resize-y"
                placeholder="Paste your resume text here (education, experience, technical skills, projects)..."
              />
            </div>

            <button
              type="button"
              onClick={handleAnalyze}
              disabled={isLoading}
              className="w-full py-3.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 rounded-xl font-semibold text-sm transition flex items-center justify-center gap-2 disabled:opacity-60 shadow-lg shadow-emerald-600/20"
            >
              {isLoading ? <><Loader2 className="h-4 w-4 animate-spin" /> Analyzing with AI...</> : <><Brain className="h-4 w-4" /> Analyze Resume</>}
            </button>
          </div>
        </>
      )}

      {mode === "results" && analysis && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold">Analysis Results for: <span className="text-emerald-400">{targetRole}</span></h3>
            <button onClick={() => setMode("home")} className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition">
              <X className="h-4 w-4" /> Analyze Another
            </button>
          </div>

          {/* Score rings */}
          <div className="bg-[#0f0f1a] border border-white/5 rounded-2xl p-6">
            <div className="flex flex-wrap justify-around gap-6">
              <ScoreRing score={analysis.overallScore || 0} label="Overall Score" color="indigo" />
              <ScoreRing score={analysis.atsScore || 0} label="ATS Score" color="emerald" />
            </div>
            {analysis.summary && (
              <p className="text-sm text-gray-300 mt-5 text-center border-t border-white/5 pt-4">{analysis.summary}</p>
            )}
          </div>

          {/* Strengths & Weaknesses */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {analysis.strengths?.length > 0 && (
              <div className="bg-[#0f0f1a] border border-emerald-500/20 rounded-2xl p-5">
                <h4 className="font-bold mb-3 flex items-center gap-2 text-emerald-400"><CheckCircle className="h-5 w-5" /> Strengths</h4>
                <ul className="space-y-2">
                  {analysis.strengths.map((s, i) => (
                    <li key={i} className="text-sm text-gray-300 flex items-start gap-2">
                      <span className="text-emerald-400 mt-1 shrink-0">✓</span>{s}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {analysis.weaknesses?.length > 0 && (
              <div className="bg-[#0f0f1a] border border-red-500/20 rounded-2xl p-5">
                <h4 className="font-bold mb-3 flex items-center gap-2 text-red-400"><AlertTriangle className="h-5 w-5" /> Areas to Improve</h4>
                <ul className="space-y-2">
                  {analysis.weaknesses.map((w, i) => (
                    <li key={i} className="text-sm text-gray-300 flex items-start gap-2">
                      <span className="text-red-400 mt-1 shrink-0">✗</span>{w}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Missing Skills */}
          {analysis.missingSkills?.length > 0 && (
            <div className="bg-[#0f0f1a] border border-white/5 rounded-2xl p-5">
              <h4 className="font-bold mb-3 text-amber-400">Missing Skills</h4>
              <div className="flex flex-wrap gap-2">
                {analysis.missingSkills.map((s, i) => (
                  <span key={i} className="px-3 py-1 bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs rounded-full">{s}</span>
                ))}
              </div>
            </div>
          )}

          {/* Recommendations */}
          {analysis.recommendations?.length > 0 && (
            <div className="bg-[#0f0f1a] border border-indigo-500/20 rounded-2xl p-5">
              <h4 className="font-bold mb-3 flex items-center gap-2 text-indigo-400"><Lightbulb className="h-5 w-5" /> AI Recommendations</h4>
              <ul className="space-y-2">
                {analysis.recommendations.map((r, i) => (
                  <li key={i} className="text-sm text-gray-300 flex items-start gap-2">
                    <span className="text-indigo-400 font-bold shrink-0">{i + 1}.</span>{r}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Interview Questions */}
          {analysis.interviewQuestions?.length > 0 && (
            <div className="bg-[#0f0f1a] border border-purple-500/20 rounded-2xl p-5">
              <h4 className="font-bold mb-3 flex items-center gap-2 text-purple-400"><Brain className="h-5 w-5" /> Likely Interview Questions</h4>
              <ul className="space-y-2">
                {analysis.interviewQuestions.map((q, i) => (
                  <li key={i} className="text-sm text-gray-300 flex items-start gap-2">
                    <span className="text-purple-400 shrink-0">Q{i + 1}.</span>{q}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
