import { describe, expect, it } from "vitest";
import type { StreetSegmentDto } from "../api/types";
import { firstSort, sortStreets } from "./streets";

const street = (name: string, aiCleanlinessScore: number | null, recentReportCount: number, district?: string) =>
  ({ name, aiCleanlinessScore, recentReportCount, district }) as StreetSegmentDto;

const streets = [
  street("Vaartkom", 68, 3, "Noord"),
  street("Ringlaan", null, 0),
  street("Oude Markt", 31, 7, "Centrum"),
  street("Bondgenotenlaan", 84, 3, "Centrum"),
];

const names = (...args: Parameters<typeof sortStreets>) => sortStreets(...args).map((s) => s.name);

describe("sortStreets", () => {
  it("starts with the dirtiest or the most reported streets, ties by name", () => {
    expect(names(streets, firstSort("score"))).toEqual(["Oude Markt", "Vaartkom", "Bondgenotenlaan", "Ringlaan"]);
    expect(names(streets, firstSort("reports"))).toEqual(["Oude Markt", "Bondgenotenlaan", "Vaartkom", "Ringlaan"]);
  });

  it("keeps streets without a value last in both directions", () => {
    expect(names(streets, { column: "score", descending: true }).at(-1)).toBe("Ringlaan");
    expect(names(streets, { column: "district", descending: false }).at(-1)).toBe("Ringlaan");
    expect(names(streets, { column: "district", descending: true })[0]).toBe("Vaartkom");
  });

  it("doesn't reorder the list it was given", () => {
    names(streets, firstSort("name"));
    expect(streets[0].name).toBe("Vaartkom");
  });
});
