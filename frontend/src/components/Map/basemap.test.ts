import { describe, expect, it } from "vitest";
import { basemap } from "./basemap";

describe("basemap", () => {
  it("uses CARTO's style for the theme, with the key", () => {
    const map = basemap("dark", "abc 123");

    expect(map.url).toBe("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png?key=abc%20123");
    expect(map.attribution).toContain("CARTO");
    expect(map.muted).toBe(false);
  });

  it("falls back to OpenStreetMap's tiles, muted, without a key", () => {
    const map = basemap("light", "");

    expect(map.url).toBe("https://tile.openstreetmap.org/{z}/{x}/{y}.png");
    expect(map.attribution).not.toContain("CARTO");
    expect(map.muted).toBe(true);
  });
});
