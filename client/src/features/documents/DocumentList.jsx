import React, { useState, useEffect } from "react";
import { 
  FileText, Search, Upload, Download, Trash2, CheckCircle, 
  XCircle, Filter, Sparkles, Loader2, Calendar, User, Info, 
  ExternalLink, FileSearch
} from "lucide-react";
import { useDocumentStore } from "../../store/documentStore.js";
import { useAuthStore } from "../../store/authStore.js";
import DocumentUploadModal from "./DocumentUploadModal.jsx";
import toast from "react-hot-toast";

export default function DocumentList() {
  const { 
    documents, fetchDocuments, deleteDocument, approveDocument, 
    rejectDocument, downloadDocument, isLoading, error 
  } = useDocumentStore();
  const { user } = useAuthStore();

  const [uploadOpen, setUploadOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [activeTab, setActiveTab] = useState("all"); // 'all' or 'pending' (HOD/Admin only)
  
  // Rejection modal state
  const [rejectingDocId, setRejectingDocId] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");

  const categories = [
    { label: "All Categories", value: "" },
    { label: "Notes", value: "notes" },
    { label: "Syllabus", value: "syllabus" },
    { label: "Circulars", value: "circular" },
    { label: "Timetables", value: "timetable" },
    { label: "Question Papers", value: "question_paper" },
    { label: "Regulations", value: "regulation" },
    { label: "Notices", value: "notice" },
    { label: "Other", value: "other" },
  ];

  const loadDocs = () => {
    const params = {};
    if (search) params.search = search;
    if (category) params.category = category;
    
    // HOD / Admin pending queue tab support
    if (activeTab === "pending") {
      params.status = "pending";
    }
    
    fetchDocuments(params).catch((err) => {
      toast.error(err.message || "Failed to load documents");
    });
  };

  useEffect(() => {
    loadDocs();
  }, [category, activeTab]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadDocs();
  };

  const handleDownload = async (docId, fileName) => {
    try {
      const url = await downloadDocument(docId);
      // Open in new tab or download directly
      window.open(url, "_blank");
      toast.success(`Opening ${fileName}`);
    } catch (err) {
      toast.error(err.message || "Failed to download document");
    }
  };

  const handleDelete = async (docId) => {
    if (!window.confirm("Are you sure you want to delete this document?")) return;
    try {
      await deleteDocument(docId);
      toast.success("Document deleted successfully");
    } catch (err) {
      toast.error(err.message || "Failed to delete document");
    }
  };

  const handleApprove = async (docId) => {
    try {
      await approveDocument(docId);
      toast.success("Document approved and published!");
      loadDocs();
    } catch (err) {
      toast.error(err.message || "Failed to approve document");
    }
  };

  const openRejectModal = (docId) => {
    setRejectingDocId(docId);
    setRejectionReason("");
  };

  const handleReject = async () => {
    if (!rejectionReason.trim()) {
      toast.error("Please provide a reason for rejection");
      return;
    }
    try {
      await rejectDocument(rejectingDocId, rejectionReason);
      toast.success("Document rejected");
      setRejectingDocId(null);
      loadDocs();
    } catch (err) {
      toast.error(err.message || "Failed to reject document");
    }
  };

  const canUpload = ["faculty", "hod", "admin", "super_admin"].includes(user?.role);
  const isApprover = ["hod", "admin", "super_admin"].includes(user?.role);

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight">University Knowledge Vault</h2>
          <p className="text-gray-400 mt-1">Access, upload, and search verified university documents and resources.</p>
        </div>
        {canUpload && (
          <button
            onClick={() => setUploadOpen(true)}
            className="px-5 py-3 bg-indigo-600 hover:bg-indigo-500 rounded-xl font-semibold shadow-lg shadow-indigo-600/20 flex items-center gap-2 transition duration-200"
          >
            <Upload className="h-4.5 w-4.5" /> Upload File
          </button>
        )}
      </div>

      {/* Tabs (All vs Pending Approvals for HOD/Admin) */}
      {isApprover && (
        <div className="flex border-b border-white/5 gap-6">
          <button
            onClick={() => setActiveTab("all")}
            className={`pb-4 text-sm font-semibold border-b-2 transition duration-150 ${
              activeTab === "all"
                ? "border-indigo-500 text-indigo-400"
                : "border-transparent text-gray-400 hover:text-white"
            }`}
          >
            All Documents
          </button>
          <button
            onClick={() => setActiveTab("pending")}
            className={`pb-4 text-sm font-semibold border-b-2 transition duration-150 flex items-center gap-2 ${
              activeTab === "pending"
                ? "border-indigo-500 text-indigo-400"
                : "border-transparent text-gray-400 hover:text-white"
            }`}
          >
            Pending Approvals
            <span className="px-2 py-0.5 text-xs bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-full font-medium">
              Review Queue
            </span>
          </button>
        </div>
      )}

      {/* Search & Filters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-[#0f0f1a] border border-white/5 p-4 rounded-2xl">
        <form onSubmit={handleSearchSubmit} className="md:col-span-2 relative">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#07070f] border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition text-white placeholder-gray-500"
            placeholder="Search documents by title, description or tag..."
          />
          <Search className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-gray-500" />
          <button type="submit" className="hidden" />
        </form>
        
        <div className="relative">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full bg-[#07070f] border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition text-white appearance-none cursor-pointer"
          >
            {categories.map((cat) => (
              <option key={cat.value} value={cat.value}>
                {cat.label}
              </option>
            ))}
          </select>
          <Filter className="absolute right-4 top-3.5 h-4.5 w-4.5 text-gray-500 pointer-events-none" />
        </div>
      </div>

      {/* Documents Grid */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <Loader2 className="h-10 w-10 text-indigo-500 animate-spin" />
          <p className="text-gray-400 text-sm font-medium">Fetching vault records...</p>
        </div>
      ) : documents.length === 0 ? (
        <div className="text-center py-20 bg-[#0f0f1a] border border-white/5 rounded-2xl flex flex-col items-center justify-center p-6">
          <FileSearch className="h-12 w-12 text-gray-600 mb-4" />
          <h4 className="text-lg font-bold text-white">No documents found</h4>
          <p className="text-gray-400 text-sm max-w-sm mt-1">
            {activeTab === "pending" 
              ? "Hooray! There are no documents awaiting approval in your department review queue."
              : "Try adjusting your search criteria or upload a new document to start."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {documents.map((doc) => (
            <div 
              key={doc._id} 
              className="bg-[#0f0f1a] border border-white/5 rounded-2xl p-6 flex flex-col justify-between hover:border-indigo-500/20 group transition-all duration-200"
            >
              <div>
                {/* Meta details & status */}
                <div className="flex justify-between items-start mb-4">
                  <span className={`px-2.5 py-0.5 text-[10px] font-semibold rounded-full uppercase tracking-wider ${
                    doc.category === "syllabus" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" :
                    doc.category === "notes" ? "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20" :
                    doc.category === "circular" ? "bg-purple-500/10 text-purple-400 border border-purple-500/20" :
                    "bg-gray-500/10 text-gray-400 border border-gray-500/20"
                  }`}>
                    {doc.category}
                  </span>

                  {/* Status Indicator */}
                  {user?.role !== "student" && (
                    <span className={`px-2 py-0.5 text-[9px] font-bold rounded-md uppercase ${
                      doc.status === "approved" ? "bg-green-500/10 text-green-400 border border-green-500/20" :
                      doc.status === "rejected" ? "bg-red-500/10 text-red-400 border border-red-500/20" :
                      "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20"
                    }`}>
                      {doc.status}
                    </span>
                  )}
                </div>

                {/* Title & Description */}
                <h3 className="font-bold text-lg text-white line-clamp-1 group-hover:text-indigo-400 transition mb-2">
                  {doc.title}
                </h3>
                <p className="text-gray-400 text-xs line-clamp-2 mb-4 leading-relaxed">
                  {doc.description || "No description provided."}
                </p>

                {/* Additional Metadata */}
                <div className="space-y-2 border-t border-white/5 pt-4 mb-6">
                  {doc.subject && (
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <span className="font-semibold text-gray-400">Subject:</span> {doc.subject}
                    </div>
                  )}
                  {doc.semester && (
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <span className="font-semibold text-gray-400">Semester:</span> Sem {doc.semester}
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <User className="h-3.5 w-3.5 text-gray-600" />
                    <span>Uploaded by: <span className="text-gray-400">{doc.uploadedBy?.name || "System"}</span></span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <Calendar className="h-3.5 w-3.5 text-gray-600" />
                    <span>Uploaded: <span className="text-gray-400">{new Date(doc.createdAt).toLocaleDateString()}</span></span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between border-t border-white/5 pt-4">
                <div className="flex gap-2">
                  {/* Download */}
                  {doc.status === "approved" && (
                    <button
                      onClick={() => handleDownload(doc._id, doc.title)}
                      className="p-2 hover:bg-indigo-600/10 text-indigo-400 hover:text-indigo-300 rounded-xl border border-indigo-500/10 hover:border-indigo-500/30 transition"
                      title="Download"
                    >
                      <Download className="h-4 w-4" />
                    </button>
                  )}
                  {/* Delete (only owner or admin) */}
                  {(doc.uploadedBy?._id === user?.id || ["admin", "super_admin"].includes(user?.role)) && (
                    <button
                      onClick={() => handleDelete(doc._id)}
                      className="p-2 hover:bg-red-500/10 text-red-400 hover:text-red-300 rounded-xl border border-red-500/10 hover:border-red-500/30 transition"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>

                {/* Approve/Reject Buttons in pending tab */}
                {activeTab === "pending" && isApprover && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => openRejectModal(doc._id)}
                      className="px-3 py-1.5 text-xs font-semibold text-red-400 border border-red-500/20 hover:bg-red-500/10 rounded-lg flex items-center gap-1 transition"
                    >
                      <XCircle className="h-3.5 w-3.5" /> Reject
                    </button>
                    <button
                      onClick={() => handleApprove(doc._id)}
                      className="px-3 py-1.5 text-xs font-semibold text-green-400 border border-green-500/20 hover:bg-green-500/10 rounded-lg flex items-center gap-1 transition"
                    >
                      <CheckCircle className="h-3.5 w-3.5" /> Approve
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload Modal */}
      <DocumentUploadModal
        isOpen={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onUploadSuccess={loadDocs}
      />

      {/* Rejection Reason Dialog */}
      {rejectingDocId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-[#0f0f1a] border border-white/5 rounded-2xl p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Info className="h-5 w-5 text-red-400" /> Rejection Explanation
            </h3>
            <p className="text-xs text-gray-400">
              Provide a brief explanation for rejecting this document upload. This will be sent as a notice to the faculty member.
            </p>
            <textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              rows="3"
              className="w-full bg-[#07070f] border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-500 transition text-white"
              placeholder="e.g. Incomplete slides, wrong syllabus reference, blurred text..."
              required
            />
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setRejectingDocId(null)}
                className="px-4 py-2 text-sm font-semibold text-gray-400 hover:text-white bg-white/5 rounded-xl border border-white/5 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleReject}
                className="px-4 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-500 rounded-xl transition"
              >
                Confirm Reject
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
