import React, { useState } from "react";
import { Settings, Moon, Sun, Bell, Globe, Shield, Loader2, Save } from "lucide-react";
import { useAuthStore } from "../../store/authStore.js";
import { useSettingsStore } from "../../store/settingsStore.js";
import api from "../../lib/axios.js";

export default function SettingsPage() {
  const { user, loadUser } = useAuthStore();
  const { theme, language, setTheme, setLanguage, t } = useSettingsStore();
  const [isSaving, setIsSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  const [prefs, setPrefs] = useState({
    theme: user?.preferences?.theme || theme || "dark",
    language: user?.preferences?.language || language || "en",
    notifications: {
      email: user?.preferences?.notifications?.email ?? true,
      push: user?.preferences?.notifications?.push ?? true,
    },
  });

  const handleThemeChange = (newTheme) => {
    setPrefs((p) => ({ ...p, theme: newTheme }));
    setTheme(newTheme);
  };

  const handleLanguageChange = (newLang) => {
    setPrefs((p) => ({ ...p, language: newLang }));
    setLanguage(newLang);
  };

  const handleSave = async () => {
    setIsSaving(true);
    setStatusMessage("");
    try {
      await api.put("/auth/me", { preferences: prefs });
      await loadUser();
      setStatusMessage(t("settingsSaved") || "Settings saved successfully!");
    } catch (err) {
      setStatusMessage(err.response?.data?.message || "Failed to save settings");
    } finally {
      setIsSaving(false);
    }
  };

  const Section = ({ title, icon: Icon, children }) => (
    <div className="bg-[#0f0f1a] border border-white/5 rounded-2xl p-6 space-y-5">
      <h3 className="font-bold flex items-center gap-2">
        <Icon className="h-5 w-5 text-indigo-400" /> {title}
      </h3>
      {children}
    </div>
  );

  const Toggle = ({ label, desc, checked, onChange }) => (
    <div className="flex items-center justify-between py-2">
      <div>
        <p className="text-sm font-medium">{label}</p>
        {desc && <p className="text-xs text-gray-500 mt-0.5">{desc}</p>}
      </div>
      <button
        type="button"
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 rounded-full transition-colors ${checked ? "bg-indigo-600" : "bg-white/10"}`}
      >
        <div className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition-transform ${checked ? "translate-x-5" : "translate-x-0"}`} />
      </button>
    </div>
  );

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div>
        <h2 className="text-3xl font-extrabold tracking-tight flex items-center gap-3">
          <Settings className="h-8 w-8 text-indigo-400" />
          {t("settings")}
        </h2>
        <p className="text-gray-400 mt-1">Customize your CampusGPT experience</p>
      </div>

      {statusMessage && (
        <div className="bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-sm rounded-xl px-4 py-3">
          {statusMessage}
        </div>
      )}

      {/* Appearance */}
      <Section title={t("appearance")} icon={Moon}>
        <div>
          <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Theme</label>
          <div className="grid grid-cols-3 gap-3">
            {[
              { value: "dark", label: t("dark"), icon: Moon },
              { value: "light", label: t("light"), icon: Sun },
              { value: "system", label: t("system"), icon: Settings },
            ].map(({ value, label, icon: Icon }) => (
              <button
                key={value}
                type="button"
                onClick={() => handleThemeChange(value)}
                className={`flex flex-col items-center gap-2 p-4 rounded-xl border transition ${
                  prefs.theme === value
                    ? "border-indigo-500 bg-indigo-500/10 text-indigo-400 font-bold"
                    : "border-white/10 text-gray-400 hover:border-white/20"
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="text-xs font-medium">{label}</span>
              </button>
            ))}
          </div>
        </div>
      </Section>

      {/* Language */}
      <Section title={t("languageRegion")} icon={Globe}>
        <div>
          <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">{t("interfaceLanguage")}</label>
          <select
            value={prefs.language}
            onChange={(e) => handleLanguageChange(e.target.value)}
            className="w-full bg-[#07070f] border border-white/10 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 transition"
          >
            <option value="en">English</option>
            <option value="hi">हिंदी (Hindi)</option>
            <option value="ta">தமிழ் (Tamil)</option>
            <option value="te">తెలుగు (Telugu)</option>
          </select>
        </div>
      </Section>

      {/* Notifications */}
      <Section title="Notifications" icon={Bell}>
        <div className="space-y-1 divide-y divide-white/5">
          <Toggle
            label="Email Notifications"
            desc="Receive notifications for document approvals and system alerts via email"
            checked={prefs.notifications.email}
            onChange={(val) => setPrefs((p) => ({ ...p, notifications: { ...p.notifications, email: val } }))}
          />
          <Toggle
            label="Push Notifications"
            desc="Real-time in-app notifications for new announcements and updates"
            checked={prefs.notifications.push}
            onChange={(val) => setPrefs((p) => ({ ...p, notifications: { ...p.notifications, push: val } }))}
          />
        </div>
      </Section>

      {/* Security info */}
      <Section title="Security" icon={Shield}>
        <div className="space-y-3 text-sm text-gray-400">
          <div className="flex items-center justify-between py-2 border-b border-white/5">
            <span>Two-Factor Authentication</span>
            <span className="text-xs px-2 py-1 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-md">Coming Soon</span>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-white/5">
            <span>Active Sessions</span>
            <span className="text-xs text-gray-500">1 device</span>
          </div>
          <div className="flex items-center justify-between py-2">
            <span>Password Last Changed</span>
            <span className="text-xs text-gray-500">
              {user?.passwordChangedAt ? new Date(user.passwordChangedAt).toLocaleDateString("en-IN") : "Never"}
            </span>
          </div>
        </div>
      </Section>

      <button
        type="button"
        onClick={handleSave}
        disabled={isSaving}
        className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 rounded-2xl font-semibold transition flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/20 disabled:opacity-60"
      >
        {isSaving ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving...</> : <><Save className="h-4 w-4" /> {t("saveSettings")}</>}
      </button>
    </div>
  );
}

