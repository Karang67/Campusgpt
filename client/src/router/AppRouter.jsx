import React, { useEffect, lazy, Suspense } from "react";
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

// Lazy-loaded routes for code-splitting
const FeaturesPage = lazy(() => import("../features/public/FeaturesPage.jsx"));
const HowItWorksPage = lazy(() => import("../features/public/HowItWorksPage.jsx"));
const RolesPage = lazy(() => import("../features/public/RolesPage.jsx"));
const PricingPage = lazy(() => import("../features/public/PricingPage.jsx"));
const FAQPage = lazy(() => import("../features/public/FAQPage.jsx"));
const AboutPage = lazy(() => import("../features/public/AboutPage.jsx"));
const CareersPage = lazy(() => import("../features/public/CareersPage.jsx"));
const ContactPage = lazy(() => import("../features/public/ContactPage.jsx"));
const PrivacyPage = lazy(() => import("../features/public/PrivacyPage.jsx"));
const TermsPage = lazy(() => import("../features/public/TermsPage.jsx"));
const CookiePolicyPage = lazy(() => import("../features/public/CookiePolicyPage.jsx"));
const SecurityPage = lazy(() => import("../features/public/SecurityPage.jsx"));

// Shell
import DashboardShell from "../components/layout/DashboardShell.jsx";
import DashboardRedirect from "../features/dashboard/DashboardRedirect.jsx";

// Lazy Dashboards
const StudentDashboard = lazy(() => import("../features/dashboard/StudentDashboard.jsx"));
const FacultyDashboard = lazy(() => import("../features/dashboard/FacultyDashboard.jsx"));
const HodDashboard = lazy(() => import("../features/dashboard/HodDashboard.jsx"));
const AdminDashboard = lazy(() => import("../features/dashboard/AdminDashboard.jsx"));
const SuperAdminDashboard = lazy(() => import("../features/dashboard/SuperAdminDashboard.jsx"));

// Lazy Feature pages
const AIChat = lazy(() => import("../features/chat/AIChat.jsx"));
const PDFChat = lazy(() => import("../features/chat/PDFChat.jsx"));
const DocumentList = lazy(() => import("../features/documents/DocumentList.jsx"));
const AttendanceAdvisor = lazy(() => import("../features/attendance/AttendanceAdvisor.jsx"));
const PlacementAssistant = lazy(() => import("../features/placement/PlacementAssistant.jsx"));
const StudyPlanner = lazy(() => import("../features/planner/StudyPlanner.jsx"));
const AIAnalytics = lazy(() => import("../features/analytics/AIAnalytics.jsx"));
const UserProfile = lazy(() => import("../features/profile/UserProfile.jsx"));
const SettingsPage = lazy(() => import("../features/profile/SettingsPage.jsx"));
const NotificationCenter = lazy(() => import("../features/notifications/NotificationCenter.jsx"));
const AuditLogs = lazy(() => import("../features/admin/AuditLogs.jsx"));
const UserManagement = lazy(() => import("../features/admin/UserManagement.jsx"));
const SearchPage = lazy(() => import("../features/search/SearchPage.jsx"));

import { useSettingsStore } from "../store/settingsStore.js";

const RouteLoader = () => (
  <div className="flex items-center justify-center min-h-[50vh]">
    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
  </div>
);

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
      <Suspense fallback={<RouteLoader />}>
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
      </Suspense>
    </BrowserRouter>
  );
};
