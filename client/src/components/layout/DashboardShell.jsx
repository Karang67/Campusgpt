import React, { useState, useEffect } from "react";
import { Outlet, Link, useNavigate, useLocation } from "react-router-dom";
import { useAuthStore } from "../../store/authStore.js";
import { useNotificationStore } from "../../store/notificationStore.js";
import {
  LayoutDashboard, MessageSquare, FileText, Calendar,
  TrendingUp, Settings, LogOut, Bell, User, Menu, X,
  Search, BookOpen, GraduationCap, Users, ShieldCheck,
  BarChart3, ToggleLeft, Key, Palette, HeartPulse,
  ScrollText, Upload, ClipboardList, ChevronRight,
} from "lucide-react";

import { useSettingsStore } from "../../store/settingsStore.js";
import { useFeatureStore } from "../../store/featureStore.js";

// Nav config per role with translation keys
const NAV_CONFIG = {
  student: [
    { key: "dashboard", label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { key: "aiChat", label: "AI Chat", path: "/chat", icon: MessageSquare },
    { key: "pdfChat", label: "PDF Chat", path: "/pdf-chat", icon: FileText },
    { key: "documents", label: "Documents", path: "/documents", icon: BookOpen },
    { key: "search", label: "Search", path: "/search", icon: Search },
    { key: "attendance", label: "Attendance", path: "/attendance", icon: TrendingUp },
    { key: "studyPlanner", label: "Study Planner", path: "/planner", icon: Calendar },
    { key: "placement", label: "Placement", path: "/placement", icon: GraduationCap },
    { key: "notifications", label: "Notifications", path: "/notifications", icon: Bell },
    { key: "profile", label: "Profile", path: "/profile", icon: User },
    { key: "settings", label: "Settings", path: "/settings", icon: Settings },
  ],
  faculty: [
    { key: "dashboard", label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { key: "aiChat", label: "AI Chat", path: "/chat", icon: MessageSquare },
    { key: "documents", label: "Documents", path: "/documents", icon: BookOpen },
    { key: "upload", label: "Upload", path: "/documents?upload=1", icon: Upload },
    { key: "search", label: "Search", path: "/search", icon: Search },
    { key: "analytics", label: "Analytics", path: "/analytics", icon: BarChart3 },
    { key: "notifications", label: "Notifications", path: "/notifications", icon: Bell },
    { key: "profile", label: "Profile", path: "/profile", icon: User },
    { key: "settings", label: "Settings", path: "/settings", icon: Settings },
  ],
  hod: [
    { key: "dashboard", label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { key: "aiChat", label: "AI Chat", path: "/chat", icon: MessageSquare },
    { key: "documents", label: "Documents", path: "/documents", icon: BookOpen },
    { key: "search", label: "Search", path: "/search", icon: Search },
    { key: "analytics", label: "Analytics", path: "/analytics", icon: BarChart3 },
    { key: "notifications", label: "Notifications", path: "/notifications", icon: Bell },
    { key: "profile", label: "Profile", path: "/profile", icon: User },
    { key: "settings", label: "Settings", path: "/settings", icon: Settings },
  ],
  admin: [
    { key: "dashboard", label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { key: "userManagement", label: "User Management", path: "/admin/users", icon: Users },
    { key: "documents", label: "Documents", path: "/documents", icon: BookOpen },
    { key: "aiChat", label: "AI Chat", path: "/chat", icon: MessageSquare },
    { key: "analytics", label: "Analytics", path: "/analytics", icon: BarChart3 },
    { key: "auditLogs", label: "Audit Logs", path: "/audit-logs", icon: ScrollText },
    { key: "search", label: "Search", path: "/search", icon: Search },
    { key: "notifications", label: "Notifications", path: "/notifications", icon: Bell },
    { key: "profile", label: "Profile", path: "/profile", icon: User },
    { key: "settings", label: "Settings", path: "/settings", icon: Settings },
  ],
  super_admin: [
    { key: "dashboard", label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { key: "userManagement", label: "User Management", path: "/admin/users", icon: Users },
    { key: "documents", label: "Documents", path: "/documents", icon: BookOpen },
    { key: "analytics", label: "Analytics", path: "/analytics", icon: BarChart3 },
    { key: "featureFlags", label: "Feature Flags", path: "/super-admin/features", icon: ToggleLeft },
    { key: "apiManager", label: "API Manager", path: "/super-admin/api-keys", icon: Key },
    { key: "themeBuilder", label: "Theme Builder", path: "/super-admin/themes", icon: Palette },
    { key: "systemHealth", label: "System Health", path: "/super-admin/health", icon: HeartPulse },
    { key: "auditLogs", label: "Audit Logs", path: "/audit-logs", icon: ScrollText },
    { key: "notifications", label: "Notifications", path: "/notifications", icon: Bell },
    { key: "settings", label: "Settings", path: "/settings", icon: Settings },
  ],
};

const ROLE_LABELS = {
  student: "Student",
  faculty: "Faculty",
  hod: "HOD",
  admin: "Admin",
  super_admin: "Super Admin",
};

const ROLE_COLORS = {
  student: "from-indigo-500 to-purple-600",
  faculty: "from-emerald-500 to-teal-600",
  hod: "from-blue-500 to-cyan-600",
  admin: "from-orange-500 to-red-600",
  super_admin: "from-pink-500 to-rose-600",
};

const ROLE_BADGE_COLORS = {
  student: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
  faculty: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  hod: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  admin: "bg-orange-500/10 text-orange-400 border-orange-500/20",
  super_admin: "bg-pink-500/10 text-pink-400 border-pink-500/20",
};

function NavItem({ item, isActive, onClick }) {
  const Icon = item.icon;
  const { t } = useSettingsStore();
  const labelText = t(item.key) || item.label;

  return (
    <Link
      to={item.path}
      onClick={onClick}
      className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 group ${
        isActive
          ? "bg-indigo-600/15 text-indigo-300 border border-indigo-500/25 shadow-sm shadow-indigo-500/10"
          : "text-gray-400 hover:bg-white/5 hover:text-white border border-transparent"
      }`}
    >
      <Icon className={`h-4 w-4 flex-shrink-0 transition-transform duration-200 ${isActive ? "text-indigo-400" : "group-hover:scale-110"}`} />
      <span className="truncate">{labelText}</span>
      {isActive && <ChevronRight className="h-3 w-3 ml-auto text-indigo-400/60" />}
    </Link>
  );
}

function SidebarContent({ navItems, user, activePathname, onLogout, onLinkClick }) {
  const { t } = useSettingsStore();
  const roleGradient = ROLE_COLORS[user?.role] || "from-indigo-500 to-purple-600";
  const badgeClass = ROLE_BADGE_COLORS[user?.role] || "bg-indigo-500/10 text-indigo-400 border-indigo-500/20";

  return (
    <div className="flex flex-col h-full">
      {/* Brand */}
      <div className="px-4 py-5 border-b border-white/5">
        <Link to="/dashboard" onClick={onLinkClick} className="flex items-center gap-3">
          <div className={`h-8 w-8 rounded-lg bg-gradient-to-br ${roleGradient} flex items-center justify-center text-sm font-bold shadow-lg`}>
            🎓
          </div>
          <span className="text-lg font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
            CampusGPT
          </span>
        </Link>
        <div className="mt-3">
          <span className={`inline-flex px-2 py-0.5 text-[10px] font-semibold rounded-full border ${badgeClass} capitalize`}>
            {ROLE_LABELS[user?.role] || user?.role}
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-white/10">
        {navItems.map((item) => {
          const isActive =
            activePathname === item.path ||
            (item.path !== "/dashboard" && activePathname.startsWith(item.path.split("?")[0]) && item.path !== "/");
          return (
            <NavItem
              key={item.path}
              item={item}
              isActive={isActive}
              onClick={onLinkClick}
            />
          );
        })}
      </nav>

      {/* User Footer */}
      <div className="px-3 py-4 border-t border-white/5 space-y-2">
        <div className="flex items-center gap-3 px-2 py-2">
          <div className={`h-9 w-9 rounded-full bg-gradient-to-tr ${roleGradient} flex items-center justify-center font-bold text-sm text-white flex-shrink-0 shadow-md`}>
            {user?.name?.[0]?.toUpperCase() || "U"}
          </div>
          <div className="overflow-hidden flex-1">
            <p className="text-sm font-semibold truncate">{user?.name}</p>
            <p className="text-xs text-gray-500 truncate">{user?.email}</p>
          </div>
        </div>
        <button
          onClick={onLogout}
          className="flex w-full items-center gap-3 px-4 py-2.5 text-sm font-medium text-red-400/80 hover:text-red-400 hover:bg-red-500/8 rounded-xl transition-all duration-150 border border-transparent hover:border-red-500/20"
        >
          <LogOut className="h-4 w-4" />
          {t("signOut")}
        </button>
      </div>
    </div>
  );
}

export default function DashboardShell() {
  const { user, logout } = useAuthStore();
  const { unreadCount, fetchNotifications } = useNotificationStore();
  const { isFeatureEnabled, fetchFlags } = useFeatureStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const rawNavItems = NAV_CONFIG[user?.role] || NAV_CONFIG.student;
  const navItems = rawNavItems.filter((item) => isFeatureEnabled(item.key));

  useEffect(() => {
    fetchFlags();
    fetchNotifications();
  }, [fetchFlags, fetchNotifications]);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-[#07070f] text-white flex font-sans">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 border-r border-white/5 bg-[#0b0b16] sticky top-0 h-screen flex-shrink-0">
        <SidebarContent
          navItems={navItems}
          user={user}
          activePathname={location.pathname}
          onLogout={handleLogout}
          onLinkClick={undefined}
        />
      </aside>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black/70 z-50 backdrop-blur-sm"
          onClick={() => setSidebarOpen(false)}
        >
          <aside
            className="w-64 bg-[#0b0b16] h-full border-r border-white/5 flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close button */}
            <div className="absolute top-4 right-4">
              <button
                onClick={() => setSidebarOpen(false)}
                className="p-1.5 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <SidebarContent
              navItems={navItems}
              user={user}
              activePathname={location.pathname}
              onLogout={handleLogout}
              onLinkClick={() => setSidebarOpen(false)}
            />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="h-16 border-b border-white/5 px-4 md:px-6 flex items-center justify-between sticky top-0 bg-[#07070f]/90 backdrop-blur-md z-40">
          <div className="flex items-center gap-3">
            <button
              className="md:hidden p-2 hover:bg-white/5 rounded-lg text-gray-400 hover:text-white transition"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Breadcrumb */}
            <div className="hidden sm:block">
              <p className="text-sm font-medium text-gray-300 capitalize">
                {location.pathname.split("/").filter(Boolean).join(" › ") || "Dashboard"}
              </p>
            </div>
          </div>

          {/* Right Header Actions */}
          <div className="flex items-center gap-2">
            {/* Search shortcut */}
            <Link
              to="/search"
              className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/8 rounded-lg text-sm text-gray-400 hover:text-white transition group"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="text-xs">Search...</span>
              <kbd className="ml-2 text-[10px] bg-white/5 border border-white/10 px-1.5 py-0.5 rounded text-gray-500">⌘K</kbd>
            </Link>

            {/* Notifications */}
            <Link
              to="/notifications"
              className="relative p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition"
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 h-4 w-4 bg-indigo-500 rounded-full text-[9px] flex items-center justify-center font-bold text-white border border-[#07070f]">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </Link>

            {/* Profile */}
            <Link
              to="/profile"
              className="flex items-center gap-2 px-2 py-1 rounded-lg hover:bg-white/5 transition"
            >
              <div className={`h-8 w-8 rounded-full bg-gradient-to-tr ${ROLE_COLORS[user?.role] || "from-indigo-500 to-purple-600"} flex items-center justify-center font-bold text-xs text-white shadow`}>
                {user?.name?.[0]?.toUpperCase() || "U"}
              </div>
              <span className="text-sm font-medium text-gray-300 hidden lg:inline">{user?.name}</span>
            </Link>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 md:p-6 lg:p-8 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
