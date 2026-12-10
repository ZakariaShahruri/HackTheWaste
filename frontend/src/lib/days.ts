import type { DayStats } from "../api/types";

/** "2026-12-10" as a date at noon, so no time zone can shift it to the day before or after. */
const atNoon = (isoDate: string) => new Date(`${isoDate}T12:00:00`);

const SHORT = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" });
const WITH_WEEKDAY = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short" });

/** "10 Dec" */
export const shortDay = (isoDate: string) => SHORT.format(atNoon(isoDate));

/** "Thu 10 Dec" */
export const fullDay = (isoDate: string) => WITH_WEEKDAY.format(atNoon(isoDate)).replace(",", "");

export const totalReports = (days: DayStats[]) => days.reduce((sum, day) => sum + day.reports, 0);
