import { describe, expect, it } from "vitest";
import tokens from "../styles/tokens.css?raw";
import { CLEANLINESS_BANDS } from "./scores";
import { contrast, readableText } from "./colors";

/** A hex token's value inside one theme's block of tokens.css. */
function token(themeSelector: string, name: string): string {
  const start = tokens.indexOf(`${themeSelector} {`);
  const block = tokens.slice(start, tokens.indexOf("}", start));
  const value = block.match(new RegExp(`--${name}: (#[0-9a-f]{6});`))?.[1];
  if (!value) throw new Error(`--${name} missing from ${themeSelector}`);
  return value;
}

describe("readableText", () => {
  it("puts white on dark colours and dark text on bright ones", () => {
    expect(readableText("#dc2626")).toBe("#ffffff");
    expect(readableText("#0b1220")).toBe("#ffffff");
    expect(readableText("#25D366")).toBe("#0f172a");
    expect(readableText("#facc15")).toBe("#0f172a");
  });

  it("falls back to white for anything that isn't a hex colour", () => {
    expect(readableText("var(--fg-soft)")).toBe("#ffffff");
  });
});

describe("score badge tokens", () => {
  it.each([":root", ':root[data-theme="dark"]'])("are readable at WCAG AA in %s", (theme) => {
    for (const { key } of CLEANLINESS_BANDS) {
      expect(contrast(token(theme, `score-${key}-soft`), token(theme, `score-${key}-text`))).toBeGreaterThanOrEqual(4.5);
    }
  });
});

describe("contrast", () => {
  it("matches the WCAG extremes", () => {
    expect(contrast("#000000", "#ffffff")).toBeCloseTo(21);
    expect(contrast("#777777", "#777777")).toBe(1);
  });
});
