import { create } from "zustand";
import api from "../lib/axios.js";

// Feature key mapping to navigation items & paths
const FEATURE_PATH_MAP = {
  aiChat: "ai_chat",
  pdfChat: "pdf_chat",
  documents: "documents",
  upload: "documents",
  search: "search",
  attendance: "attendance",
  studyPlanner: "study_planner",
  placement: "placement",
  analytics: "analytics",
  userManagement: "user_management",
  auditLogs: "audit_logs",
  notifications: "notifications",
};

export const useFeatureStore = create((set, get) => ({
  flags: {},
  loaded: false,

  fetchFlags: async () => {
    try {
      const res = await api.get("/superadmin/public-features");
      const list = res.data.data?.flags || [];
      const map = {};
      list.forEach((f) => {
        map[f.key] = f.isEnabled;
      });
      set({ flags: map, loaded: true });
    } catch (err) {
      set({ loaded: true });
    }
  },

  isFeatureEnabled: (navKey) => {
    const flagKey = FEATURE_PATH_MAP[navKey] || navKey;
    const flags = get().flags;
    // Default to enabled if flagKey not present
    return flags[flagKey] !== undefined ? flags[flagKey] : true;
  },

  updateFlag: (key, isEnabled) => {
    set((state) => ({
      flags: { ...state.flags, [key]: isEnabled },
    }));
  },
}));
