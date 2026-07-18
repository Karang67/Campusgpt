import React, { useState, useEffect, useRef } from "react";
import {
  Upload, FileText, Send, Sparkles, FileUp, Search, Loader2,
  ChevronRight, ArrowLeft, Bot, User, CheckCircle, X, ShieldAlert,
} from "lucide-react";
import { useAuthStore } from "../../store/authStore.js";
import { useDocumentStore } from "../../store/documentStore.js";
import api from "../../lib/axios.js";
import toast from "react-hot-toast";

// Simple message content markdown-like renderer
function MessageContent({ content }) {
  const lines = content.split("\n");
  return (
    <div className="space-y-1.5 text-sm leading-relaxed">
      {lines.map((line, i) => {
        if (line.startsWith("### ")) return <h3 key={i} className="font-bold text-base mt-2">{line.slice(4)}</h3>;
        if (line.startsWith("## ")) return <h2 key={i} className="font-bold text-lg mt-3">{line.slice(3)}</h2>;
        if (line.startsWith("# ")) return <h1 key={i} className="font-bold text-xl mt-3">{line.slice(2)}</h1>;
        if (line.startsWith("- ") || line.startsWith("* ")) return <div key={i} className="flex gap-2"><span className="text-indigo-400 shrink-0 mt-0.5">•</span><span>{line.slice(2)}</span></div>;
        if (/^\d+\.\s/.test(line)) return <div key={i} className="flex gap-2"><span className="text-indigo-400 shrink-0 font-semibold">{line.match(/^\d+/)[0]}.</span><span>{line.replace(/^\d+\.\s/, "")}</span></div>;
        if (line.startsWith("**") && line.endsWith("**")) return <p key={i} className="font-bold">{line.slice(2, -2)}</p>;
        if (line.trim() === "") return <div key={i} className="h-1" />;
        // Bold inline
        const boldParts = line.split(/\*\*(.*?)\*\*/g);
        return (
          <p key={i}>
            {boldParts.map((part, j) => j % 2 === 1 ? <strong key={j}>{part}</strong> : part)}
          </p>
        );
      })}
    </div>
  );
}

export default function PDFChat() {
  const { user } = useAuthStore();
  const { documents, fetchDocuments, uploadDocument, isLoading: isDocsLoading } = useDocumentStore();
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("library"); // library | upload
  const [uploadFile, setUploadFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const canUpload = ["faculty", "hod", "admin", "super_admin"].includes(user?.role);

  useEffect(() => {
    // Load department documents on load
    fetchDocuments({ department: user?.department, limit: 100 });
  }, [fetchDocuments, user?.department]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Handle document selection
  const handleSelectDoc = (doc) => {
    setSelectedDoc(doc);
    setMessages([
      {
        role: "assistant",
        content: `I've loaded **${doc.title}**. You can ask me to summarize it, search for specific sections, or explain facts from this document! 📚`,
      },
    ]);
  };

  // Upload handler for faculty
  const handleUpload = async (e) => {
    e.preventDefault();
    if (!uploadFile) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append("file", uploadFile);
    formData.append("title", title || uploadFile.name.replace(/\.[^/.]+$/, ""));
    formData.append("subject", subject || "General");
    formData.append("department", user?.department || "");
    formData.append("category", "notes");

    try {
      const doc = await uploadDocument(formData);
      toast.success("Document uploaded and indexed successfully!");
      setUploadFile(null);
      setTitle("");
      setSubject("");
      setActiveTab("library");
      handleSelectDoc(doc);
    } catch (err) {
      toast.error(err.message || "Failed to upload document");
    } finally {
      setIsUploading(false);
    }
  };

  // SSE Stream PDF Chat message handler
  const handleSend = async (e) => {
    e?.preventDefault();
    const text = input.trim();
    if (!text || isStreaming || !selectedDoc) return;

    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setIsStreaming(true);

    // Placeholder message for assistant response
    setMessages((prev) => [...prev, { role: "assistant", content: "", isStreaming: true }]);

    try {
      const token = localStorage.getItem("token");
      const url = `${import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1"}/chat/pdf`;

      // Use FormData as endpoint has upload.single("file") middleware
      const formData = new FormData();
      formData.append("question", text);
      formData.append("documentId", selectedDoc._id);

      const response = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let fullContent = "";
      let citations = [];

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split("\n").filter((l) => l.startsWith("data: "));

        for (const line of lines) {
          try {
            const parsed = JSON.parse(line.slice(6));
            if (parsed.type === "citations") {
              citations = parsed.citations || [];
            } else if (parsed.type === "chunk") {
              fullContent += parsed.content;
              setMessages((prev) => {
                const copy = [...prev];
                copy[copy.length - 1] = { ...copy[copy.length - 1], content: fullContent, isStreaming: true };
                return copy;
              });
            } else if (parsed.type === "done") {
              setMessages((prev) => {
                const copy = [...prev];
                copy[copy.length - 1] = { role: "assistant", content: fullContent, citations, isStreaming: false };
                return copy;
              });
            } else if (parsed.type === "error") {
              throw new Error(parsed.message);
            }
          } catch {
            // ignore partial parse errors
          }
        }
      }
    } catch (err) {
      toast.error("Failed to query document: " + err.message);
      setMessages((prev) => {
        const copy = [...prev];
        copy[copy.length - 1] = {
          role: "assistant",
          content: "Sorry, I had trouble reading the document chunks. Make sure the document is processed.",
          isStreaming: false,
          error: true,
        };
        return copy;
      });
    } finally {
      setIsStreaming(false);
    }
  };

  const filteredDocs = documents.filter((doc) =>
    doc.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (doc.subject && doc.subject.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="h-[calc(100vh-7rem)] flex rounded-2xl overflow-hidden border border-white/5 bg-[#0a0a14]">
      {/* ─── Document Sidebar ───────────────────────────────────── */}
      <div className={`w-72 border-r border-white/5 flex flex-col bg-[#0b0b16] ${selectedDoc ? "hidden lg:flex" : "w-full lg:w-72 flex"}`}>
        {/* Tabs */}
        <div className="flex border-b border-white/5">
          <button
            onClick={() => setActiveTab("library")}
            className={`flex-1 py-3 text-xs font-semibold border-b-2 transition ${
              activeTab === "library" ? "border-indigo-500 text-indigo-400" : "border-transparent text-gray-500 hover:text-white"
            }`}
          >
            Library Docs
          </button>
          <button
            onClick={() => setActiveTab("upload")}
            className={`flex-1 py-3 text-xs font-semibold border-b-2 transition ${
              activeTab === "upload" ? "border-indigo-500 text-indigo-400" : "border-transparent text-gray-500 hover:text-white"
            }`}
          >
            Upload New
          </button>
        </div>

        {activeTab === "library" ? (
          <div className="flex-1 flex flex-col min-h-0">
            {/* Search */}
            <div className="p-3 border-b border-white/5">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-500" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search local documents..."
                  className="w-full bg-[#07070f] border border-white/8 rounded-xl pl-9 pr-3 py-2 text-xs focus:outline-none focus:border-indigo-500 text-white"
                />
              </div>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto p-3 space-y-1.5 scrollbar-thin">
              {isDocsLoading ? (
                <div className="flex justify-center py-10">
                  <Loader2 className="h-5 w-5 text-indigo-400 animate-spin" />
                </div>
              ) : filteredDocs.length === 0 ? (
                <div className="text-center py-10">
                  <FileText className="h-8 w-8 text-gray-700 mx-auto mb-2" />
                  <p className="text-xs text-gray-500">No documents found</p>
                </div>
              ) : (
                filteredDocs.map((doc) => (
                  <div
                    key={doc._id}
                    onClick={() => handleSelectDoc(doc)}
                    className={`p-3 rounded-xl cursor-pointer border transition text-left group ${
                      selectedDoc?._id === doc._id
                        ? "bg-indigo-600/10 border-indigo-500/30 text-indigo-300"
                        : "bg-white/[0.01] border-white/5 hover:bg-white/3 hover:border-white/10 text-gray-400 hover:text-white"
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <FileText className="h-4 w-4 shrink-0 mt-0.5 text-indigo-400" />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold truncate leading-normal">{doc.title}</p>
                        <p className="text-[10px] text-gray-500 mt-1 capitalize">{doc.subject || "General"} • {doc.type}</p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        ) : (
          /* Upload tab */
          <div className="flex-1 p-5 overflow-y-auto space-y-4">
            {canUpload ? (
              <form onSubmit={handleUpload} className="space-y-4">
                <div className="text-center">
                  <FileUp className="h-8 w-8 text-indigo-400 mx-auto mb-2" />
                  <h4 className="text-xs font-bold">Upload Study Material</h4>
                  <p className="text-[10px] text-gray-500 mt-0.5">Faculty can upload PDFs up to 100MB</p>
                </div>

                {!uploadFile ? (
                  <label className="border border-dashed border-white/10 hover:border-indigo-500/30 rounded-xl p-6 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-white/5 transition">
                    <Upload className="h-6 w-6 text-gray-500 mb-2" />
                    <span className="text-xs font-semibold">Select PDF File</span>
                    <input
                      type="file"
                      accept=".pdf"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files?.[0]) {
                          setUploadFile(e.target.files[0]);
                          setTitle(e.target.files[0].name.replace(/\.[^/.]+$/, ""));
                        }
                      }}
                    />
                  </label>
                ) : (
                  <div className="p-3 bg-white/5 border border-white/10 rounded-xl flex items-center justify-between">
                    <span className="text-xs truncate max-w-[150px]">{uploadFile.name}</span>
                    <button type="button" onClick={() => setUploadFile(null)} className="text-xs text-red-400 hover:text-red-300">
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}

                <div>
                  <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Document Title</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Unit 3 Operating Systems"
                    className="w-full bg-[#07070f] border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-indigo-500 text-white"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Subject / Tag</label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="e.g. OS, DBMS, Mathematics"
                    className="w-full bg-[#07070f] border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-indigo-500 text-white"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isUploading || !uploadFile}
                  className="w-full py-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-40 rounded-xl text-xs font-semibold shadow-lg shadow-indigo-600/20 transition flex items-center justify-center gap-1.5"
                >
                  {isUploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCircle className="h-3.5 w-3.5" />}
                  {isUploading ? "Uploading & Indexing..." : "Process Document"}
                </button>
              </form>
            ) : (
              /* Student can upload warning */
              <div className="text-center py-8">
                <ShieldAlert className="h-10 w-10 text-amber-500/80 mx-auto mb-3" />
                <h4 className="text-xs font-semibold text-white">Upload Access Restricted</h4>
                <p className="text-[10px] text-gray-500 mt-2 leading-relaxed">
                  Only Faculty, HOD, and Administrators can upload new documents. Students can chat with any document in their department's library.
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ─── Chat Workspace ─────────────────────────────────────── */}
      <div className={`flex-1 flex flex-col min-w-0 ${!selectedDoc ? "hidden lg:flex" : "flex"}`}>
        {!selectedDoc ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-[#0a0a14]">
            <div className="h-14 w-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mb-6">
              <Sparkles className="h-6 w-6 text-indigo-400" />
            </div>
            <h3 className="text-lg font-bold text-white">Select a Document</h3>
            <p className="text-sm text-gray-400 mt-2 max-w-sm">
              Please choose a processed study material from the library on the left to start a focused PDF Chat session.
            </p>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="h-14 border-b border-white/5 px-5 flex items-center justify-between shrink-0 bg-[#0b0b16]">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setSelectedDoc(null)}
                  className="lg:hidden p-1 bg-white/5 border border-white/10 rounded-lg text-gray-400 hover:text-white"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-indigo-400 shrink-0" />
                    <span className="text-sm font-bold truncate max-w-[200px]">{selectedDoc.title}</span>
                  </div>
                </div>
              </div>
              {isStreaming && (
                <span className="flex items-center gap-1.5 text-xs text-indigo-400">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  Analyzing PDF...
                </span>
              )}
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#0a0a14] scrollbar-thin">
              {messages.map((msg, i) => (
                <div key={i} className={`flex gap-3 max-w-2xl ${msg.role === "user" ? "ml-auto flex-row-reverse" : ""}`}>
                  <div className={`h-8 w-8 rounded-xl flex items-center justify-center shrink-0 border ${
                    msg.role === "user" ? "bg-indigo-600/15 border-indigo-500/20 text-indigo-400" : "bg-white/5 border-white/10 text-gray-300"
                  }`}>
                    {msg.role === "user" ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                  </div>
                  <div className="space-y-1.5 min-w-0">
                    <div className={`p-4 rounded-2xl border ${
                      msg.role === "user"
                        ? "bg-indigo-600/10 border-indigo-500/20 text-indigo-100 rounded-tr-none"
                        : "bg-white/[0.04] border-white/5 text-gray-200 rounded-tl-none"
                    }`}>
                      {msg.role === "user" ? (
                        <p className="text-sm">{msg.content}</p>
                      ) : msg.content ? (
                        <MessageContent content={msg.content} />
                      ) : (
                        <div className="flex items-center gap-1.5 py-1">
                          <span className="h-2 w-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                          <span className="h-2 w-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                          <span className="h-2 w-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Form */}
            <div className="p-4 border-t border-white/5 bg-[#0b0b16]">
              <form onSubmit={handleSend} className="flex gap-3">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  className="flex-1 bg-[#07070f] border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 placeholder-gray-500 transition"
                  placeholder={`Ask a question about "${selectedDoc.title}"...`}
                  disabled={isStreaming}
                />
                <button
                  type="submit"
                  className="p-3.5 bg-indigo-600 hover:bg-indigo-500 rounded-xl font-semibold shadow-lg shadow-indigo-600/20 transition disabled:opacity-50"
                  disabled={isStreaming || !input.trim()}
                >
                  <Send className="h-4.5 w-4.5" />
                </button>
              </form>
              <p className="text-[9px] text-gray-600 mt-2 text-center">
                Responses are synthesized from facts extracted only within this document.
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
