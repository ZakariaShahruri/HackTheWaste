import { describe, expect, it } from "vitest";
import { UNSCORED, bandColor, byNeed, cleanest, cleanlinessBand, dirtyStreets } from "./scores";

const street = (name: string, aiCleanlinessScore: number | null) => ({ name, aiCleanlinessScore });

describe("byNeed", () => {
  it("puts the dirtiest street first and unscored streets last", () => {
    const streets = [street("new", null), street("clean", 90), street("dirty", 31), street("ok", 66)];

    expect([...streets].sort(byNeed).map((s) => s.name)).toEqual(["dirty", "ok", "clean", "new"]);
  });
});

describe("dirtyStreets", () => {
  it("leaves out clean and unscored streets", () => {
    const streets = [street("new", null), street("ok", 66), street("clean", 79.6), street("dirty", 31)];
    expect(dirtyStreets(streets).map((s) => s.name)).toEqual(["dirty", "ok"]);
  });
});

describe("cleanest", () => {
  it("ignores unscored streets", () => {
    expect(cleanest([street("new", null), street("clean", 90), street("dirty", 31)])?.name).toBe("clean");
  });

  it("is undefined when nothing is scored yet", () => {
    expect(cleanest([street("new", null)])).toBeUndefined();
  });
});

describe("cleanlinessBand", () => {
  it.each([
    [100, "Clean"],
    [80, "Clean"],
    [79.6, "Clean"],
    [79.4, "Mild litter"],
    [60, "Mild litter"],
    [45, "Moderate waste"],
    [39.4, "Critical"],
    [0, "Critical"],
  ])("labels %d as %s, like the backend", (score, label) => {
    expect(cleanlinessBand(score).label).toBe(label);
  });

  it("has its own band for a street without a score", () => {
    expect(cleanlinessBand(null)).toBe(UNSCORED);
  });
});

describe("bandColor", () => {
  it("points at the band's token", () => {
    expect(bandColor(cleanlinessBand(45))).toBe("var(--score-moderate)");
  });
});
