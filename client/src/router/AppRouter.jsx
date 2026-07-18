import React, { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore.js";
import { ProtectedRoute } from "./ProtectedRoute.jsx";

// Public pages
import LandingPage from "../features/landing/LandingPage.jsx";
import LoginPage from "../features/auth/LoginPage.jsx";
import RegisterPage from "../features/auth/RegisterPage.jsx";
import VerifyOtpPage from "../features/auth/VerifyOtpPage.jsx";
import ForgotPasswordPage from "../features/auth/ForgotPasswordPage.jsx";
import ResetPasswordPage from "../features/auth/ResetPasswordPage.jsx";
import FeaturesPage from "../features/public/FeaturesPage.jsx";
import HowItWorksPage from "../features/public/HowItWorksPage.jsx";
import RolesPage from "../features/public/RolesPage.jsx";
import PricingPage from "../features/public/PricingPage.jsx";
import FAQPage from "../features/public/FAQPage.jsx";
import AboutPage from "../features/public/AboutPage.jsx";
import CareersPage from "../features/public/CareersPage.jsx";
import ContactPage from "../features/public/ContactPage.jsx";
import PrivacyPage from "../features/public/PrivacyPage.jsx";
import TermsPage from "../features/public/TermsPage.jsx";
import CookiePolicyPage from "../features/public/CookiePolicyPage.jsx";
import SecurityPage from "../features/public/SecurityPage.jsx";

// Shell
import DashboardShell from "../components/layout/DashboardShell.jsx";
import DashboardRedirect from "../features/dashboard/DashboardRedirect.jsx";

// Dashboards
import StudentDashboard from "../features/dashboard/StudentDashboard.jsx";
import FacultyDashboard from "../features/dashboard/FacultyDashboard.jsx";
import HodDashboard from "../features/dashboard/HodDashboard.jsx";
import AdminDashboard from "../features/dashboard/AdminDashboard.jsx";
import SuperAdminDashboard from "../features/dashboard/SuperAdminDashboard.jsx";

// Feature pages
import AIChat from "../features/chat/AIChat.jsx";
import PDFChat from "../features/chat/PDFChat.jsx";
import DocumentList from "../features/documents/DocumentList.jsx";
import AttendanceAdvisor from "../features/attendance/AttendanceAdvisor.jsx";
import PlacementAssistant from "../features/placement/PlacementAssistant.jsx";
import StudyPlanner from "../features/planner/StudyPlanner.jsx";
import AIAnalytics from "../features/analytics/AIAnalytics.jsx";
import UserProfile from "../features/profile/UserProfile.jsx";
import SettingsPage from "../features/profile/SettingsPage.jsx";
import NotificationCenter from "../features/notifications/NotificationCenter.jsx";
import AuditLogs from "../features/admin/AuditLogs.jsx";
import UserManagement from "../features/admin/UserManagement.jsx";
import SearchPage from "../features/search/SearchPage.jsx";

import { useSettingsStore } from "../store/settingsStore.js";

export const AppRouter = () => {
  const { user, loadUser, isLoading } = useAuthStore();
  const { initSettings } = useSettingsStore();

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  useEffect(() => {
    if (user?.preferences) {
      initSettings(user.preferences);
    } else {
      initSettings(null);
    }
  }, [user, initSettings]);

  if (isLoading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-[#07070f] text-white">
        <div className="flex flex-col items-center gap-5">
          <div className="relative h-14 w-14">
            <div className="absolute inset-0 rounded-full border-2 border-indigo-500/20" />
            <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-indigo-500 animate-spin" />
            <div className="absolute inset-2 rounded-full bg-gradient-to-br from-indigo-500/20 to-purple-500/20 flex items-center justify-center text-lg">
              🎓
            </div>
          </div>
          <div className="text-center">
            <p className="text-sm font-semibold text-white">CampusGPT</p>
            <p className="text-xs text-gray-500 mt-0.5">Loading your workspace...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/verify-otp" element={<Navigate to="/login" replace />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/features" element={<FeaturesPage />} />
        <Route path="/how-it-works" element={<HowItWorksPage />} />
        <Route path="/roles" element={<RolesPage />} />
        <Route path="/pricing" element={<PricingPage />} />
        <Route path="/faq" element={<FAQPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/careers" element={<CareersPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/cookies" element={<CookiePolicyPage />} />
        <Route path="/security" element={<SecurityPage />} />

        {/* Protected Shell */}
        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <DashboardShell />
            </ProtectedRoute>
          }
        >
          {/* Redirect /dashboard to role-specific page */}
          <Route path="dashboard" element={<DashboardRedirect />} />

          {/* Role dashboards */}
          <Route path="student" element={<ProtectedRoute allowedRoles={["student"]}><StudentDashboard /></ProtectedRoute>} />
          <Route path="faculty" element={<ProtectedRoute allowedRoles={["faculty"]}><FacultyDashboard /></ProtectedRoute>} />
          <Route path="hod" element={<ProtectedRoute allowedRoles={["hod"]}><HodDashboard /></ProtectedRoute>} />
          <Route path="admin" element={<ProtectedRoute allowedRoles={["admin", "super_admin"]}><AdminDashboard /></ProtectedRoute>} />
          <Route path="super-admin" element={<ProtectedRoute allowedRoles={["super_admin"]}><SuperAdminDashboard /></ProtectedRoute>} />

          {/* Core features */}
          <Route path="chat" element={<AIChat />} />
          <Route path="pdf-chat" element={<PDFChat />} />
          <Route path="documents" element={<DocumentList />} />
          <Route path="attendance" element={<AttendanceAdvisor />} />
          <Route path="placement" element={<PlacementAssistant />} />
          <Route path="planner" element={<StudyPlanner />} />
          <Route path="analytics" element={<AIAnalytics />} />
          <Route path="search" element={<SearchPage />} />

          {/* Profile & settings */}
          <Route path="profile" element={<UserProfile />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="notifications" element={<NotificationCenter />} />

          {/* Admin routes */}
          <Route
            path="admin/users"
            element={
              <ProtectedRoute allowedRoles={["admin", "super_admin"]}>
                <UserManagement />
              </ProtectedRoute>
            }
          />
          <Route
            path="audit-logs"
            element={
              <ProtectedRoute allowedRoles={["admin", "super_admin"]}>
                <AuditLogs />
              </ProtectedRoute>
            }
          />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};
