import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// ── Apply saved theme immediately before first render ──────────────
try {
  const saved = localStorage.getItem("campusgpt-theme-index");
  const idx = parseInt(saved, 10);
  const KEYS = ["indigo", "teal", "rose", "green", "orange", "purple"];
  if (Number.isFinite(idx) && idx > 0 && idx < KEYS.length) {
    document.documentElement.setAttribute("data-theme", KEYS[idx]);
  }
} catch { /* localStorage may be unavailable */ }

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
