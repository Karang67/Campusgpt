import { create } from "zustand";
import api from "../lib/axios.js";

export const useDocumentStore = create((set, get) => ({
  documents: [],
  totalDocuments: 0,
  totalPages: 1,
  currentPage: 1,
  isLoading: false,
  error: null,

  fetchDocuments: async (params = {}) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get("/documents", { params });
      const { documents, total, page, totalPages } = response.data.data;
      set({
        documents,
        totalDocuments: total,
        currentPage: page,
        totalPages,
        isLoading: false,
      });
      return documents;
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to fetch documents";
      set({ error: msg, isLoading: false });
      throw new Error(msg);
    }
  },

  uploadDocument: async (formData) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.post("/documents", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      set({ isLoading: false });
      return response.data.data.document;
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to upload document";
      set({ error: msg, isLoading: false });
      throw new Error(msg);
    }
  },

  updateDocument: async (id, data) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.put(`/documents/${id}`, data);
      const updatedDoc = response.data.data.document;
      
      // Update local state
      const { documents } = get();
      set({
        documents: documents.map((doc) => (doc._id === id ? updatedDoc : doc)),
        isLoading: false,
      });
      return updatedDoc;
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to update document";
      set({ error: msg, isLoading: false });
      throw new Error(msg);
    }
  },

  deleteDocument: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await api.delete(`/documents/${id}`);
      
      // Update local state by filtering out deleted document
      const { documents } = get();
      set({
        documents: documents.filter((doc) => doc._id !== id),
        isLoading: false,
      });
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to delete document";
      set({ error: msg, isLoading: false });
      throw new Error(msg);
    }
  },

  approveDocument: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.patch(`/documents/${id}/approve`);
      const approvedDoc = response.data.data.document;
      
      // Update local state
      const { documents } = get();
      set({
        documents: documents.map((doc) => (doc._id === id ? approvedDoc : doc)),
        isLoading: false,
      });
      return approvedDoc;
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to approve document";
      set({ error: msg, isLoading: false });
      throw new Error(msg);
    }
  },

  rejectDocument: async (id, reason) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.patch(`/documents/${id}/reject`, { reason });
      const rejectedDoc = response.data.data.document;
      
      // Update local state
      const { documents } = get();
      set({
        documents: documents.map((doc) => (doc._id === id ? rejectedDoc : doc)),
        isLoading: false,
      });
      return rejectedDoc;
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to reject document";
      set({ error: msg, isLoading: false });
      throw new Error(msg);
    }
  },

  downloadDocument: async (id) => {
    try {
      const response = await api.get(`/documents/${id}/download`);
      return response.data.data.url;
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to download document";
      throw new Error(msg);
    }
  },

  clearError: () => set({ error: null }),
}));
