import { useSyncExternalStore } from "react";

export type ThemePreference = "system" | "light" | "dark";
export type Theme = "light" | "dark";

/** Also read by the inline script in index.html, which applies the theme before first paint. */
export const THEME_STORAGE_KEY = "leuven-go-theme";

const DARK_QUERY = "(prefers-color-scheme: dark)";

/** Browser chrome colours, matching the top bar's --surface in each theme. */
const CHROME: Record<Theme, string> = { light: "#ffffff", dark: "#181c19" };

const listeners = new Set<() => void>();

function savedPreference(): ThemePreference {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return saved === "light" || saved === "dark" ? saved : "system";
  } catch {
    // Storage can be blocked (private mode, strict cookie settings); fall back to the system theme.
    return "system";
  }
}

let current = savedPreference();

export function getPreference(): ThemePreference {
  return current;
}

export function resolveTheme(preference: ThemePreference, systemDark: boolean): Theme {
  if (preference === "system") return systemDark ? "dark" : "light";
  return preference;
}

function currentTheme(): Theme {
  return resolveTheme(current, matchMedia(DARK_QUERY).matches);
}

function applyTheme() {
  const theme = currentTheme();
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", CHROME[theme]);
}

export function setPreference(preference: ThemePreference) {
  current = preference;
  try {
    if (preference === "system") localStorage.removeItem(THEME_STORAGE_KEY);
    else localStorage.setItem(THEME_STORAGE_KEY, preference);
  } catch {
    // Not saved, but still applied for this visit.
  }
  applyTheme();
  listeners.forEach((notify) => notify());
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  const system = matchMedia(DARK_QUERY);
  // Following the system means an OS switch to dark mode applies live.
  const onSystemChange = () => {
    applyTheme();
    notify();
  };
  system.addEventListener("change", onSystemChange);
  return () => {
    listeners.delete(notify);
    system.removeEventListener("change", onSystemChange);
  };
}

export function useThemePreference(): ThemePreference {
  return useSyncExternalStore(subscribe, getPreference, () => "system");
}

/** The theme on screen, for what CSS can't reach: map tiles and canvas colours. */
export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, currentTheme, () => "light");
}
