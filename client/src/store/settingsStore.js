import { create } from "zustand";

// Dictionary of translations
const TRANSLATIONS = {
  en: {
    dashboard: "Dashboard",
    aiChat: "AI Chat",
    pdfChat: "PDF Chat",
    documents: "Documents",
    search: "Search",
    attendance: "Attendance",
    studyPlanner: "Study Planner",
    placement: "Placement Assistant",
    notifications: "Notifications",
    profile: "Profile",
    settings: "Settings",
    analytics: "Analytics",
    userManagement: "User Management",
    auditLogs: "Audit Logs",
    featureFlags: "Feature Flags",
    apiManager: "API Key Manager",
    themeBuilder: "Theme Builder",
    systemHealth: "System Health",
    signOut: "Sign Out",
    appearance: "Appearance",
    languageRegion: "Language & Region",
    interfaceLanguage: "Interface Language",
    saveSettings: "Save Settings",
    settingsSaved: "Settings saved successfully!",
    dark: "Dark",
    light: "Light",
    system: "System",
  },
  hi: {
    dashboard: "डैशबोर्ड (Dashboard)",
    aiChat: "एआई चैट (AI Chat)",
    pdfChat: "पीडीएफ चैट (PDF Chat)",
    documents: "दस्तावेज़ (Documents)",
    search: "खोजें (Search)",
    attendance: "उपस्थिति (Attendance)",
    studyPlanner: "अध्ययन योजना (Study Planner)",
    placement: "प्लेसमेंट सहायक (Placement)",
    notifications: "सूचनाएं (Notifications)",
    profile: "प्रोफ़ाइल (Profile)",
    settings: "सेटिंग्स (Settings)",
    analytics: "विश्लेषण (Analytics)",
    userManagement: "उपयोगकर्ता प्रबंधन",
    auditLogs: "ऑडिट लॉग",
    featureFlags: "फीचर झंडे",
    apiManager: "एपीआई कुंजी प्रबंधक",
    themeBuilder: "थीम बिल्डर",
    systemHealth: "सिस्टम स्वास्थ्य",
    signOut: "साइन आउट",
    appearance: "दिखावट (Appearance)",
    languageRegion: "भाषा और क्षेत्र",
    interfaceLanguage: "इंटरफ़ेस भाषा",
    saveSettings: "सेटिंग्स सहेजें",
    settingsSaved: "सेटिंग्स सफलतापूर्वक सहेजी गईं!",
    dark: "डार्क (Dark)",
    light: "लाइट (Light)",
    system: "सिस्टम (System)",
  },
  ta: {
    dashboard: "முகப்பலகை (Dashboard)",
    aiChat: "AI அரட்டை",
    pdfChat: "PDF அரட்டை",
    documents: "ஆவணங்கள்",
    search: "தேடு",
    attendance: "வருகை",
    studyPlanner: "படிப்புக் திட்டம்",
    placement: "வேலைவாய்ப்பு உதவியாளர்",
    notifications: "அறிவிப்புகள்",
    profile: "சுயவிவரம்",
    settings: "அமைப்புகள்",
    analytics: "பகுப்பாய்வு",
    userManagement: "பயனர் நிர்வாகம்",
    auditLogs: "தணிக்கைப் பதிவுகள்",
    featureFlags: "அம்சங்கள்",
    apiManager: "API நிர்வாகி",
    themeBuilder: "தீம் அமைப்பாளர்",
    systemHealth: "அமைப்பின் ஆரோக்கியம்",
    signOut: "வெளியேறு",
    appearance: "தோற்றம்",
    languageRegion: "மொழி & பகுதி",
    interfaceLanguage: "இணைப்பு மொழி",
    saveSettings: "அமைப்புகளைச் சேமி",
    settingsSaved: "அமைப்புகள் வெற்றிகரமாக சேமிக்கப்பட்டன!",
    dark: "கருமை (Dark)",
    light: "வெளிச்சம் (Light)",
    system: "அமைப்பு (System)",
  },
  te: {
    dashboard: "డాష్‌బోర్డ్ (Dashboard)",
    aiChat: "AI చాట్",
    pdfChat: "PDF చాట్",
    documents: "పత్రాలు",
    search: "శోధించండి",
    attendance: "హాజరు",
    studyPlanner: "స్టడీ ప్లానర్",
    placement: "ప్లేస్‌మెంట్ అసిస్టెంట్",
    notifications: "నోటిఫికేషన్‌లు",
    profile: "ప్రొఫైల్",
    settings: "సెట్టింగ్‌లు",
    analytics: "విశ్లేషణలు",
    userManagement: "యూజర్ మేనేజ్‌మెంట్",
    auditLogs: "ఆడిట్ లాగ్‌లు",
    featureFlags: "ఫీచర్ ఫ్లాగ్స్",
    apiManager: "API మేనేజర్",
    themeBuilder: "థీమ్ బిల్డర్",
    systemHealth: "సిస్టమ్ హెల్త్",
    signOut: "సైన్ అవుట్",
    appearance: "రూపము (Appearance)",
    languageRegion: "భాష & ప్రాంతం",
    interfaceLanguage: "ఇంటర్ఫేస్ భాష",
    saveSettings: "సెట్టింగ్‌లను సేవ్ చేయండి",
    settingsSaved: "సెట్టింగ్‌లు విజ‌య‌వంతంగా సేవ్ చేయ‌బ‌డ్డాయి!",
    dark: "డార్క్ (Dark)",
    light: "లైట్ (Light)",
    system: "సిస్టమ్ (System)",
  },
};

export const applyThemeClass = (theme) => {
  const root = document.documentElement;
  root.classList.remove("light", "dark");

  let activeTheme = theme;
  if (theme === "system") {
    activeTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  root.classList.add(activeTheme);
  root.setAttribute("data-theme", activeTheme);
};

export const useSettingsStore = create((set, get) => ({
  theme: localStorage.getItem("app_theme") || "dark",
  language: localStorage.getItem("app_language") || "en",

  setTheme: (newTheme) => {
    localStorage.setItem("app_theme", newTheme);
    applyThemeClass(newTheme);
    set({ theme: newTheme });
  },

  setLanguage: (newLang) => {
    localStorage.setItem("app_language", newLang);
    set({ language: newLang });
  },

  initSettings: (userPreferences) => {
    const theme = userPreferences?.theme || localStorage.getItem("app_theme") || "dark";
    const language = userPreferences?.language || localStorage.getItem("app_language") || "en";
    
    applyThemeClass(theme);
    set({ theme, language });
  },

  t: (key) => {
    const lang = get().language || "en";
    return TRANSLATIONS[lang]?.[key] || TRANSLATIONS.en[key] || key;
  },
}));
