import api from "../lib/axios.js";

// ─── Chat sessions ──────────────────────────────────────────────────────────
export const chatApi = {
  getSessions: () => api.get("/chat/sessions"),
  createSession: (data) => api.post("/chat/sessions", data),
  getSession: (id) => api.get(`/chat/sessions/${id}`),
  deleteSession: (id) => api.delete(`/chat/sessions/${id}`),
  updateTitle: (id, title) => api.patch(`/chat/sessions/${id}/title`, { title }),
};

// ─── Documents ───────────────────────────────────────────────────────────────
export const documentApi = {
  getAll: (params) => api.get("/documents", { params }),
  getById: (id) => api.get(`/documents/${id}`),
  upload: (formData) => api.post("/documents/upload", formData, { headers: { "Content-Type": "multipart/form-data" } }),
  update: (id, data) => api.put(`/documents/${id}`, data),
  delete: (id) => api.delete(`/documents/${id}`),
  approve: (id) => api.patch(`/documents/${id}/approve`),
  reject: (id, reason) => api.patch(`/documents/${id}/reject`, { reason }),
  process: (id) => api.post(`/documents/${id}/process`),
  download: (id) => api.get(`/documents/${id}/download`),
};

// ─── AI Tools ────────────────────────────────────────────────────────────────
export const aiApi = {
  generateNotes: (data) => api.post("/ai/notes", data),
  generateQuestions: (data) => api.post("/ai/questions", data),
  generateStudyPlan: (data) => api.post("/ai/study-plan", data),
  getStudyPlans: () => api.get("/ai/study-plans"),
  deleteStudyPlan: (id) => api.delete(`/ai/study-plans/${id}`),
  predictAttendance: (data) => api.post("/ai/attendance", data),
  getAttendance: () => api.get("/ai/attendance"),
  analyzeResume: (formData) => api.post("/ai/resume", formData, { headers: { "Content-Type": "multipart/form-data" } }),
  summarize: (data) => api.post("/ai/summarize", data),
  flashcards: (data) => api.post("/ai/flashcards", data),
  tts: (data) => api.post("/ai/tts", data, { responseType: "blob" }),
};

// ─── Notifications ───────────────────────────────────────────────────────────
export const notificationApi = {
  getAll: (params) => api.get("/notifications", { params }),
  markRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.patch("/notifications/read-all"),
  delete: (id) => api.delete(`/notifications/${id}`),
};

// ─── Analytics ───────────────────────────────────────────────────────────────
export const analyticsApi = {
  getDashboard: () => api.get("/analytics/dashboard"),
  getDocumentStats: () => api.get("/analytics/documents"),
  getUserActivity: () => api.get("/analytics/activity"),
  getAIUsage: () => api.get("/analytics/ai-usage"),
};

// ─── Admin ───────────────────────────────────────────────────────────────────
export const adminApi = {
  getStats: () => api.get("/admin/stats"),
  getUsers: (params) => api.get("/admin/users", { params }),
  createUser: (data) => api.post("/admin/users", data),
  updateUser: (id, data) => api.put(`/admin/users/${id}`, data),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  getDepartments: () => api.get("/departments"),
  createDepartment: (data) => api.post("/departments", data),
  updateDepartment: (id, data) => api.put(`/departments/${id}`, data),
  deleteDepartment: (id) => api.delete(`/departments/${id}`),
  getAuditLogs: (params) => api.get("/audit", { params }),
};

// ─── Search ──────────────────────────────────────────────────────────────────
export const searchApi = {
  search: (query, filters) => api.get("/search", { params: { q: query, ...filters } }),
};
