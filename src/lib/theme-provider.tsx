"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

export type ThemeName = "default" | "halloween" | "thanksgiving" | "christmas" | "new-years" | "valentines" | "st-patricks" | "easter" | "summer" | "july-4th" | "cats" | "dogs" | "rain" | "butterflies" | "money" | "stripclub" | "cyberpunk" | "vaporwave" | "matrix" | "ocean" | "sunset" | "forest" | "neon" | "retro";

export type AutoThemeSettings = {
  enabled: boolean;
  manualOverride: ThemeName | null;
};

type ThemeContextValue = {
  theme: ThemeName;
  setTheme: (t: ThemeName) => void;
  autoThemeEnabled: boolean;
  setAutoThemeEnabled: (enabled: boolean) => void;
};

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

const STORAGE_KEY = "app_theme";
const AUTO_THEME_KEY = "auto_theme_enabled";

// Detect current holiday based on date
function detectHolidayTheme(): ThemeName | null {
  const now = new Date();
  const month = now.getMonth() + 1; // 1-12
  const day = now.getDate();

  // New Years (Dec 26 - Jan 6)
  if ((month === 12 && day >= 26) || (month === 1 && day <= 6)) {
    return "new-years";
  }
  // Valentines (Feb 7-17)
  if (month === 2 && day >= 7 && day <= 17) {
    return "valentines";
  }
  // St Patricks (Mar 10-20)
  if (month === 3 && day >= 10 && day <= 20) {
    return "st-patricks";
  }
  // Easter (Mar 25 - Apr 10, approximate)
  if ((month === 3 && day >= 25) || (month === 4 && day <= 10)) {
    return "easter";
  }
  // July 4th (Jun 28 - Jul 8)
  if ((month === 6 && day >= 28) || (month === 7 && day <= 8)) {
    return "july-4th";
  }
  // Summer (Jun 15 - Aug 31)
  if ((month === 6 && day >= 15) || month === 7 || (month === 8)) {
    return "summer";
  }
  // Halloween (Oct 20 - Nov 2)
  if ((month === 10 && day >= 20) || (month === 11 && day <= 2)) {
    return "halloween";
  }
  // Thanksgiving (Nov 15-30)
  if (month === 11 && day >= 15 && day <= 30) {
    return "thanksgiving";
  }
  // Christmas (Dec 1-25)
  if (month === 12 && day >= 1 && day <= 25) {
    return "christmas";
  }

  return null;
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [autoThemeEnabled, setAutoThemeEnabledState] = useState<boolean>(() => {
    try {
      if (typeof window !== "undefined") {
        const stored = localStorage.getItem(AUTO_THEME_KEY);
        return stored === "true";
      }
    } catch {}
    return true; // Auto-detect enabled by default
  });

  const [theme, setThemeState] = useState<ThemeName>(() => {
    try {
      if (typeof window !== "undefined") {
        // Check if auto-theme is enabled
        const autoEnabled = localStorage.getItem(AUTO_THEME_KEY) === "true" || localStorage.getItem(AUTO_THEME_KEY) === null;
        if (autoEnabled) {
          const holidayTheme = detectHolidayTheme();
          if (holidayTheme) return holidayTheme;
        }
        
        const stored = localStorage.getItem(STORAGE_KEY) as ThemeName | null;
  const validThemes: ThemeName[] = ["halloween", "thanksgiving", "christmas", "new-years", "valentines", "st-patricks", "easter", "summer", "july-4th", "cats", "dogs", "rain", "butterflies", "money", "stripclub", "cyberpunk", "vaporwave", "matrix", "ocean", "sunset", "forest", "neon", "retro", "default"];
        if (stored && validThemes.includes(stored)) {
          return stored;
        }
      }
    } catch {}
    return "default";
  });

  const setAutoThemeEnabled = (enabled: boolean) => {
    setAutoThemeEnabledState(enabled);
    try {
      localStorage.setItem(AUTO_THEME_KEY, String(enabled));
      if (enabled) {
        const holidayTheme = detectHolidayTheme();
        if (holidayTheme) {
          setThemeState(holidayTheme);
        }
      }
    } catch {}
  };

  // Apply class to body and persist on change
  useEffect(() => {
    if (typeof document === "undefined") return;
    const body = document.body;
    const classes: Record<ThemeName, string> = {
      default: "theme-default",
      halloween: "theme-halloween",
      thanksgiving: "theme-thanksgiving",
      christmas: "theme-christmas",
      "new-years": "theme-new-years",
      valentines: "theme-valentines",
      "st-patricks": "theme-st-patricks",
      easter: "theme-easter",
      summer: "theme-summer",
      "july-4th": "theme-july-4th",
      cats: "theme-cats",
      dogs: "theme-dogs",
      rain: "theme-rain",
      butterflies: "theme-butterflies",
  money: "theme-money",
  stripclub: "theme-stripclub",
      cyberpunk: "theme-cyberpunk",
      vaporwave: "theme-vaporwave",
      matrix: "theme-matrix",
      ocean: "theme-ocean",
      sunset: "theme-sunset",
      forest: "theme-forest",
      neon: "theme-neon",
      retro: "theme-retro",
    };

    // Remove any previous theme-* classes
  body.classList.remove("theme-default", "theme-halloween", "theme-thanksgiving", "theme-christmas", "theme-new-years", "theme-valentines", "theme-st-patricks", "theme-easter", "theme-summer", "theme-july-4th", "theme-cats", "theme-dogs", "theme-rain", "theme-butterflies", "theme-money", "theme-stripclub", "theme-cyberpunk", "theme-vaporwave", "theme-matrix", "theme-ocean", "theme-sunset", "theme-forest", "theme-neon", "theme-retro");
    // Add current
    body.classList.add(classes[theme]);

    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {}
  }, [theme]);

  const value = useMemo(() => ({ 
    theme, 
    setTheme: setThemeState,
    autoThemeEnabled,
    setAutoThemeEnabled 
  }), [theme, autoThemeEnabled]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}
