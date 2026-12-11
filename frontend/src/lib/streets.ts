import type { StreetSegmentDto } from "../api/types";

export type StreetColumn = "name" | "district" | "reports" | "clan" | "score";

export interface StreetSort {
  column: StreetColumn;
  descending: boolean;
}

const VALUE: Record<StreetColumn, (street: StreetSegmentDto) => string | number | null | undefined> = {
  name: (s) => s.name,
  district: (s) => s.district,
  reports: (s) => s.recentReportCount,
  clan: (s) => s.facultyName,
  score: (s) => s.aiCleanlinessScore,
};

/** The order a column starts in: the dirtiest and the most reported streets first, names from A to Z. */
export const firstSort = (column: StreetColumn): StreetSort => ({ column, descending: column === "reports" });

/** Sorted by one column, with streets that have no value there last in both directions. */
export function sortStreets(streets: StreetSegmentDto[], { column, descending }: StreetSort): StreetSegmentDto[] {
  const value = VALUE[column];
  return [...streets].sort((a, b) => {
    const [x, y] = [value(a), value(b)];
    if (x == null || y == null) return x == null ? (y == null ? 0 : 1) : -1;
    const order = typeof x === "string" ? x.localeCompare(String(y)) : x - Number(y);
    return (descending ? -order : order) || a.name.localeCompare(b.name);
  });
}
