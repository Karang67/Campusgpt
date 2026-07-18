import React, { useState, useEffect } from "react";
import { X, Upload, File, Loader2 } from "lucide-react";
import { useDocumentStore } from "../../store/documentStore.js";
import { useAuthStore } from "../../store/authStore.js";
import api from "../../lib/axios.js";
import toast from "react-hot-toast";

export default function DocumentUploadModal({ isOpen, onClose, onUploadSuccess }) {
  const { uploadDocument, isLoading } = useDocumentStore();
  const { user } = useAuthStore();
  
  const [departments, setDepartments] = useState([]);
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("notes");
  const [selectedDept, setSelectedDept] = useState("");
  const [visibility, setVisibility] = useState("department");
  const [subject, setSubject] = useState("");
  const [semester, setSemester] = useState("");
  const [academicYear, setAcademicYear] = useState("2026-2027");
  const [tags, setTags] = useState("");

  useEffect(() => {
    if (isOpen) {
      // Fetch departments for dropdown
      api.get("/departments")
        .then((res) => {
          setDepartments(res.data.data.departments || []);
          // Pre-select user's department if available
          if (user?.department) {
            const deptId = typeof user.department === "object" ? user.department._id : user.department;
            setSelectedDept(deptId || "");
          }
        })
        .catch((err) => console.error("Error fetching departments", err));
    }
  }, [isOpen, user]);

  if (!isOpen) return null;

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    // Check size limit (e.g., 50MB)
    if (selectedFile.size > 50 * 1024 * 1024) {
      toast.error("File size exceeds 50MB limit");
      return;
    }

    setFile(selectedFile);
    // Pre-fill title if empty
    if (!title) {
      const baseName = selectedFile.name.substring(0, selectedFile.name.lastIndexOf(".")) || selectedFile.name;
      setTitle(baseName);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      toast.error("Please select a file to upload");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("title", title);
    formData.append("description", description);
    formData.append("category", category);
    formData.append("department", selectedDept);
    formData.append("visibility", visibility);
    formData.append("subject", subject);
    formData.append("semester", semester);
    formData.append("academicYear", academicYear);
    formData.append("tags", tags);

    try {
      await uploadDocument(formData);
      toast.success("Document uploaded successfully! Verification OTP/approval pending HOD review.");
      onUploadSuccess();
      // Reset form
      setFile(null);
      setTitle("");
      setDescription("");
      setCategory("notes");
      setSubject("");
      setSemester("");
      setTags("");
      onClose();
    } catch (err) {
      toast.error(err.message || "Failed to upload document");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-[#0f0f1a] border border-white/5 rounded-2xl p-6 md:p-8 shadow-2xl flex flex-col my-8">
        
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <Upload className="h-5 w-5 text-indigo-400" /> Upload Document
            </h3>
            <p className="text-gray-400 text-xs mt-1">Submit files to the university knowledge database.</p>
          </div>
          <button 
            onClick={onClose} 
            className="p-1.5 hover:bg-white/5 rounded-lg text-gray-400 hover:text-white transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* File drop area */}
          <div className="border-2 border-dashed border-white/10 hover:border-indigo-500/30 rounded-xl p-6 text-center bg-[#07070f] relative group transition">
            <input
              type="file"
              onChange={handleFileChange}
              accept=".pdf,.docx,.doc,.txt,.ppt,.pptx,image/*"
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            {file ? (
              <div className="flex flex-col items-center">
                <File className="h-10 w-10 text-indigo-400 mb-2" />
                <p className="text-sm font-semibold text-white truncate max-w-md">{file.name}</p>
                <p className="text-xs text-gray-500 mt-1">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                <p className="text-[10px] text-indigo-400 underline mt-2">Click or drag to replace</p>
              </div>
            ) : (
              <div className="flex flex-col items-center">
                <Upload className="h-10 w-10 text-gray-500 mb-2 group-hover:scale-110 transition" />
                <p className="text-sm font-medium text-gray-300">Drag & drop your file, or <span className="text-indigo-400">browse</span></p>
                <p className="text-[10px] text-gray-500 mt-1">Supports PDF, DOCX, TXT, PPTX and Images up to 50MB</p>
              </div>
            )}
          </div>

          {/* Title & Description */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-[#07070f] border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500 transition text-white"
                placeholder="Document Title"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Subject / Course</label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full bg-[#07070f] border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500 transition text-white"
                placeholder="e.g. Machine Learning"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows="2"
              className="w-full bg-[#07070f] border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500 transition text-white"
              placeholder="Brief description of the content..."
            />
          </div>

          {/* Department, Category, Visibility */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Department</label>
              <select
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                className="w-full bg-[#07070f] border border-white/10 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 transition text-white"
                required
              >
                <option value="">Select Department</option>
                {departments.map((dept) => (
                  <option key={dept._id} value={dept._id}>
                    {dept.name} ({dept.code})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-[#07070f] border border-white/10 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 transition text-white"
              >
                <option value="notes">Notes</option>
                <option value="syllabus">Syllabus</option>
                <option value="circular">Circular</option>
                <option value="timetable">Timetable</option>
                <option value="question_paper">Question Paper</option>
                <option value="regulation">Regulation</option>
                <option value="notice">Notice</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Visibility</label>
              <select
                value={visibility}
                onChange={(e) => setVisibility(e.target.value)}
                className="w-full bg-[#07070f] border border-white/10 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 transition text-white"
              >
                <option value="public">Public (All Departments)</option>
                <option value="department">Department Only</option>
                <option value="faculty">Faculty Only</option>
                <option value="admin">Admin Only</option>
              </select>
            </div>
          </div>

          {/* Semester, Academic Year, Tags */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Semester</label>
              <input
                type="number"
                min="1"
                max="10"
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                className="w-full bg-[#07070f] border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500 transition text-white"
                placeholder="e.g. 5"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Academic Year</label>
              <input
                type="text"
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                className="w-full bg-[#07070f] border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500 transition text-white"
                placeholder="e.g. 2026-2027"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Tags</label>
              <input
                type="text"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                className="w-full bg-[#07070f] border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500 transition text-white"
                placeholder="Tags (comma separated)"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 justify-end pt-4 border-t border-white/5">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="px-5 py-2.5 text-sm font-semibold text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-xl transition border border-white/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-6 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 rounded-xl shadow-lg shadow-indigo-600/20 flex items-center gap-2 transition"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Uploading...
                </>
              ) : (
                "Upload File"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
