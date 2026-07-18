import { create } from "zustand";
import api from "../lib/axios.js";

export const useAuthStore = create((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,

  register: async (name, email, password, role, department) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.post("/auth/register", { name, email, password, role, department });
      const { user, accessToken } = response.data.data;
      localStorage.setItem("token", accessToken);
      set({ user, isAuthenticated: true, isLoading: false });
      return user;
    } catch (err) {
      const msg = err.response?.data?.message || "Registration failed";
      set({ error: msg, isLoading: false });
      throw new Error(msg);
    }
  },

  verifyOtp: async (email, otp) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.post("/auth/verify-otp", { email, otp });
      set({ isLoading: false });
      return response.data;
    } catch (err) {
      const msg = err.response?.data?.message || "OTP verification failed";
      set({ error: msg, isLoading: false });
      throw new Error(msg);
    }
  },

  login: async (email, password, rememberMe) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.post("/auth/login", { email, password, rememberMe });
      const { user, accessToken } = response.data.data;
      localStorage.setItem("token", accessToken);
      set({ user, isAuthenticated: true, isLoading: false });
      return user;
    } catch (err) {
      const msg = err.response?.data?.message || "Login failed";
      set({ error: msg, isLoading: false });
      throw new Error(msg);
    }
  },

  logout: async () => {
    set({ isLoading: true });
    try {
      await api.post("/auth/logout");
    } catch (err) {
      console.error("Logout failed:", err);
    } finally {
      localStorage.removeItem("token");
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },

  loadUser: async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      set({ isLoading: false, isAuthenticated: false });
      return;
    }

    set({ isLoading: true, error: null });
    try {
      const response = await api.get("/auth/me");
      const { user } = response.data.data;
      set({ user, isAuthenticated: true, isLoading: false });
    } catch (err) {
      localStorage.removeItem("token");
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },

  clearError: () => set({ error: null }),
}));
