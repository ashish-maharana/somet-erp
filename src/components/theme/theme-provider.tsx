"use client";

import { createContext, useContext, useEffect, useMemo, useSyncExternalStore } from "react";

type Theme = "light" | "dark" | "system";

type ThemeContextValue = {
  theme: Theme;
  resolvedTheme: "light" | "dark";
  setTheme: (theme: Theme) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

function resolveTheme(theme: Theme) {
  if (typeof window === "undefined") return theme === "dark" ? "dark" : "light";
  if (theme === "system") {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  return theme;
}

function getStoredTheme(): Theme {
  if (typeof window === "undefined") return "system";
  const stored = localStorage.getItem("somet-theme");
  return stored === "light" || stored === "dark" || stored === "system" ? stored : "system";
}

function subscribeToTheme(callback: () => void) {
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  window.addEventListener("storage", callback);
  window.addEventListener("somet-theme-change", callback);
  media.addEventListener("change", callback);

  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("somet-theme-change", callback);
    media.removeEventListener("change", callback);
  };
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useSyncExternalStore(subscribeToTheme, getStoredTheme, () => "system" as Theme);
  const resolvedTheme = resolveTheme(theme);

  function writeThemeCookies(themeValue: Theme, resolved: "light" | "dark") {
    document.cookie = `somet-theme=${encodeURIComponent(themeValue)}; path=/; max-age=31536000; samesite=lax`;
    document.cookie = `somet-theme-resolved=${resolved}; path=/; max-age=31536000; samesite=lax`;
  }

  useEffect(() => {
    document.documentElement.classList.toggle("dark", resolvedTheme === "dark");
    writeThemeCookies(theme, resolvedTheme);
  }, [theme, resolvedTheme]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      resolvedTheme,
      setTheme(nextTheme) {
        const nextResolved = resolveTheme(nextTheme);
        localStorage.setItem("somet-theme", nextTheme);
        writeThemeCookies(nextTheme, nextResolved);
        document.documentElement.classList.toggle("dark", nextResolved === "dark");
        window.dispatchEvent(new Event("somet-theme-change"));
      }
    }),
    [theme, resolvedTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used inside ThemeProvider");
  return context;
}
