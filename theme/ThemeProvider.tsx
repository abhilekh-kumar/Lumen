// src/theme/ThemeProvider.tsx
"use client";
import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

type Theme = "light" | "dark";
type Mode = "light" | "dark" | "system";

type ThemeContextValue = {
  theme: Theme; // resolved theme applied to UI
  mode: Mode; // user selection (default "system")
  setMode: (m: Mode) => void; // set "light" | "dark" | "system"
  setTheme: (t: Theme) => void; // setTheme("light" | "dark") also sets mode
  toggleTheme: () => void; // quick toggle between light/dark
};

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);
const LS_MODE_KEY = "themeMode";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  // Default to "system" if nothing saved (ensures Follow system is selected by default)
  const [mode, setModeState] = useState<Mode>(() => {
    if (typeof window === "undefined") return "system";
    const saved = window.localStorage.getItem(LS_MODE_KEY) as Mode | null;
    return saved === "light" || saved === "dark" || saved === "system"
      ? saved
      : "system";
  }); // [1]

  // Track OS preference for system mode
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return (
      window.matchMedia?.("(prefers-color-scheme: dark)")?.matches ?? false
    );
  }); // [2]

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia?.("(prefers-color-scheme: dark)");
    if (!mq) return;
    const handler = (e: MediaQueryListEvent) => setSystemPrefersDark(e.matches);
    mq.addEventListener?.("change", handler);
    return () => mq.removeEventListener?.("change", handler);
  }, []); // [2]

  // Resolve applied theme from mode+OS
  const theme: Theme = useMemo(
    () => (mode === "system" ? (systemPrefersDark ? "dark" : "light") : mode),
    [mode, systemPrefersDark]
  ); // [2]

  // Apply Tailwind dark class and persist mode
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    window.localStorage.setItem(LS_MODE_KEY, mode);
  }, [theme, mode]); // [3]

  const setMode = (m: Mode) => setModeState(m);
  const setTheme = (t: Theme) => setModeState(t);
  const toggleTheme = () =>
    setModeState((p) => (p === "dark" ? "light" : "dark"));

  return (
    <ThemeContext.Provider
      value={{ theme, mode, setMode, setTheme, toggleTheme }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}
