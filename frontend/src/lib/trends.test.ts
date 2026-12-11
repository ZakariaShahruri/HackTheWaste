import { describe, expect, it } from "vitest";
import type { DayStats, HotspotDto } from "../api/types";
import { activeTrend, cleanedTrend, reportTrend } from "./trends";

const NOW = Date.parse("2026-12-11T12:00:00Z");
const daysAgo = (days: number) => new Date(NOW - days * 24 * 60 * 60 * 1000).toISOString();
const open = (opened: number) => ({ status: "OPEN", createdAt: daysAgo(opened), lastUpdatedAt: daysAgo(0) }) as HotspotDto;
const cleaned = (opened: number, done: number) =>
  ({ status: "RESOLVED", createdAt: daysAgo(opened), lastUpdatedAt: daysAgo(done) }) as HotspotDto;

describe("trends", () => {
  it("splits two weeks of reports at seven days", () => {
    const days = Array.from({ length: 14 }, (_, i) => ({ reports: i < 7 ? 1 : 3 }) as DayStats);
    expect(reportTrend(days)).toEqual({ now: 21, before: 7 });
  });

  it("counts a hotspot as active from its first report until it's cleaned up", () => {
    const hotspots = [open(10), open(2), cleaned(9, 5), cleaned(12, 8)];
    expect(activeTrend(hotspots, NOW)).toEqual({ now: 2, before: 2 });
  });

  it("counts the spots cleaned in each week", () => {
    expect(cleanedTrend([cleaned(3, 1), cleaned(9, 6.9), cleaned(12, 8), cleaned(30, 20), open(2)], NOW)).toEqual({ now: 2, before: 1 });
  });
});
