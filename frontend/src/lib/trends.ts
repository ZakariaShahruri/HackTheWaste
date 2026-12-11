import type { DayStats, HotspotDto } from "../api/types";
import { totalReports } from "./days";

/** A figure now and a week earlier. */
export interface Trend {
  now: number;
  before: number;
}

const WEEK_DAYS = 7;
const WEEK_MS = WEEK_DAYS * 24 * 60 * 60 * 1000;

/** The last 7 days of reports, today included, against the 7 before. */
export function reportTrend(days: DayStats[]): Trend {
  return {
    now: totalReports(days.slice(-WEEK_DAYS)),
    before: totalReports(days.slice(-2 * WEEK_DAYS, -WEEK_DAYS)),
  };
}

/** When a crew cleaned the spot up: a resolved hotspot never changes again, later reports there open a new one. */
const cleanedAt = (h: HotspotDto) => (h.status === "RESOLVED" ? Date.parse(h.lastUpdatedAt) : Infinity);

/** Hotspots still to clean up, now and a week ago. */
export function activeTrend(hotspots: HotspotDto[], now: number): Trend {
  const activeAt = (time: number) => hotspots.filter((h) => Date.parse(h.createdAt) <= time && cleanedAt(h) > time).length;
  return { now: activeAt(now), before: activeAt(now - WEEK_MS) };
}

/** Hotspots cleaned up in the last 7 days, against the 7 before. */
export function cleanedTrend(hotspots: HotspotDto[], now: number): Trend {
  const cleanedIn = (from: number, to: number) => hotspots.filter((h) => cleanedAt(h) > from && cleanedAt(h) <= to).length;
  return { now: cleanedIn(now - WEEK_MS, now), before: cleanedIn(now - 2 * WEEK_MS, now - WEEK_MS) };
}
