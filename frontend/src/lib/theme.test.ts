import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import indexHtml from "../../index.html?raw";
import { act, renderHook } from "@testing-library/react";
import { getPreference, resolveTheme, setPreference, THEME_STORAGE_KEY, useTheme } from "./theme";

function stubSystemTheme(dark: boolean) {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: dark && query === "(prefers-color-scheme: dark)",
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
}

describe("theme", () => {
  beforeEach(() => {
    localStorage.clear();
    document.head.innerHTML = '<meta name="theme-color" content="">';
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("follows the system unless a theme was picked", () => {
    expect(resolveTheme("system", true)).toBe("dark");
    expect(resolveTheme("system", false)).toBe("light");
    expect(resolveTheme("light", true)).toBe("light");
    expect(resolveTheme("dark", false)).toBe("dark");
  });

  it("applies and remembers a picked theme", () => {
    stubSystemTheme(false);
    setPreference("dark");

    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
    expect(document.querySelector('meta[name="theme-color"]')?.getAttribute("content")).toBe("#181c19");
  });

  it("forgets the choice when going back to the system theme", () => {
    stubSystemTheme(true);
    setPreference("light");
    setPreference("system");

    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
    expect(document.documentElement.dataset.theme).toBe("dark");
  });

  it("tells components which theme is on screen as it changes", () => {
    stubSystemTheme(true);
    setPreference("system");
    const { result } = renderHook(() => useTheme());
    expect(result.current).toBe("dark");

    act(() => setPreference("light"));

    expect(result.current).toBe("light");
  });

  it("still switches for this visit when storage is blocked", () => {
    stubSystemTheme(false);
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("blocked", "SecurityError");
    });

    setPreference("dark");

    expect(getPreference()).toBe("dark");
    expect(document.documentElement.dataset.theme).toBe("dark");
  });

  it("shares its storage key with the no-flash script in index.html", () => {
    expect(indexHtml).toContain(`localStorage.getItem("${THEME_STORAGE_KEY}")`);
  });
});
