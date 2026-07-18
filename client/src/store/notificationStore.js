import { create } from "zustand";
import api from "../lib/axios.js";

export const useNotificationStore = create((set, get) => ({
  notifications: [],
  unreadCount: 0,
  isLoading: false,
  error: null,

  fetchNotifications: async (params = {}) => {
    set({ isLoading: true, error: null });
    try {
      const res = await api.get("/notifications", { params });
      const { notifications } = res.data.data;
      const unread = notifications.filter((n) => !n.read).length;
      set({ notifications, unreadCount: unread, isLoading: false });
    } catch (err) {
      set({ error: err.response?.data?.message || "Failed to load notifications", isLoading: false });
    }
  },

  markRead: async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      set((state) => ({
        notifications: state.notifications.map((n) => n._id === id ? { ...n, read: true } : n),
        unreadCount: Math.max(0, state.unreadCount - 1),
      }));
    } catch (err) {
      set({ error: err.response?.data?.message || "Failed to mark as read" });
    }
  },

  markAllRead: async () => {
    try {
      await api.patch("/notifications/read-all");
      set((state) => ({
        notifications: state.notifications.map((n) => ({ ...n, read: true })),
        unreadCount: 0,
      }));
    } catch (err) {
      set({ error: err.response?.data?.message || "Failed to mark all as read" });
    }
  },

  deleteNotification: async (id) => {
    try {
      await api.delete(`/notifications/${id}`);
      set((state) => ({
        notifications: state.notifications.filter((n) => n._id !== id),
        unreadCount: state.notifications.find((n) => n._id === id && !n.read)
          ? state.unreadCount - 1
          : state.unreadCount,
      }));
    } catch (err) {
      set({ error: err.response?.data?.message || "Failed to delete notification" });
    }
  },

  addRealtime: (notification) => {
    set((state) => ({
      notifications: [notification, ...state.notifications],
      unreadCount: state.unreadCount + 1,
    }));
  },

  clearError: () => set({ error: null }),
}));
