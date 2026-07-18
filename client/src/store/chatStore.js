import { create } from "zustand";
import api from "../lib/axios.js";

export const useChatStore = create((set, get) => ({
  sessions: [],
  activeSession: null,
  messages: [],
  isLoadingSessions: false,
  isLoadingMessages: false,
  isSending: false,
  error: null,

  fetchSessions: async () => {
    set({ isLoadingSessions: true, error: null });
    try {
      const res = await api.get("/chat/sessions");
      set({ sessions: res.data.data.sessions || [], isLoadingSessions: false });
    } catch (err) {
      set({ error: err.response?.data?.message || "Failed to load sessions", isLoadingSessions: false });
    }
  },

  createSession: async (title = "New Chat") => {
    try {
      const res = await api.post("/chat/sessions", { title });
      const session = res.data.data.session;
      set((state) => ({ sessions: [session, ...state.sessions], activeSession: session, messages: [] }));
      return session;
    } catch (err) {
      set({ error: err.response?.data?.message || "Failed to create session" });
      throw err;
    }
  },

  loadSession: async (sessionId) => {
    set({ isLoadingMessages: true, error: null });
    try {
      const res = await api.get(`/chat/sessions/${sessionId}`);
      const { session, messages } = res.data.data;
      set({ activeSession: session, messages: messages || [], isLoadingMessages: false });
    } catch (err) {
      set({ error: err.response?.data?.message || "Failed to load session", isLoadingMessages: false });
    }
  },

  deleteSession: async (sessionId) => {
    try {
      await api.delete(`/chat/sessions/${sessionId}`);
      const { sessions, activeSession } = get();
      const filtered = sessions.filter((s) => s._id !== sessionId);
      set({
        sessions: filtered,
        activeSession: activeSession?._id === sessionId ? null : activeSession,
        messages: activeSession?._id === sessionId ? [] : get().messages,
      });
    } catch (err) {
      set({ error: err.response?.data?.message || "Failed to delete session" });
    }
  },

  addMessage: (message) => {
    set((state) => ({ messages: [...state.messages, message] }));
  },

  updateLastMessage: (content) => {
    set((state) => {
      const msgs = [...state.messages];
      if (msgs.length > 0 && msgs[msgs.length - 1].role === "assistant") {
        msgs[msgs.length - 1] = { ...msgs[msgs.length - 1], content };
      }
      return { messages: msgs };
    });
  },

  setIsSending: (val) => set({ isSending: val }),

  clearError: () => set({ error: null }),
}));
