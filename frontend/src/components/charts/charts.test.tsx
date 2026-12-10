import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import type { DayStats, StatsDto, StreetSegmentDto } from "../../api/types";
import { TEST_CHART_WIDTH } from "../../test/setup";
import { DailyCleanlinessChart } from "./DailyCleanlinessChart";
import { DailyReportsChart } from "./DailyReportsChart";
import { LitterTypesChart } from "./LitterTypesChart";
import { PipelineFunnel } from "./PipelineFunnel";
import { PunchCard } from "./PunchCard";
import { StreetBandsRing } from "./StreetBandsRing";

const days: DayStats[] = [
  { date: "2026-12-07", reports: 2, cleanliness: 60 },
  { date: "2026-12-08", reports: 0, cleanliness: null },
  { date: "2026-12-09", reports: 11, cleanliness: 39.6 },
  { date: "2026-12-10", reports: 1, cleanliness: 85 },
];

const chart = () => screen.getByRole("application");
const tip = () => screen.getByRole("status", { hidden: true });

describe("DailyReportsChart", () => {
  it("sums up the chart for screen readers", () => {
    render(<DailyReportsChart days={days} />);
    expect(chart()).toHaveAccessibleName(/14 reports in the last 4 days, most on Wed 9 Dec with 11/);
  });

  it("starts at today and reads the days with the arrow keys", async () => {
    const user = userEvent.setup();
    render(<DailyReportsChart days={days} />);
    expect(tip()).toBeEmptyDOMElement();

    await user.tab();
    expect(tip()).toHaveTextContent("1 report" + "today so far");
    await user.keyboard("{ArrowLeft}");
    expect(tip()).toHaveTextContent("11 reports" + "Wed 9 Dec");
    await user.keyboard("{Home}{ArrowLeft}");
    expect(tip()).toHaveTextContent("2 reports" + "Mon 7 Dec");
    await user.keyboard("{Escape}");
    expect(tip()).toBeEmptyDOMElement();
  });

  it("snaps to the nearest day under the pointer and lets go of it when the mouse leaves", () => {
    render(<DailyReportsChart days={days} />);
    fireEvent.pointerMove(chart(), { clientX: TEST_CHART_WIDTH * 0.62, clientY: 100 });
    expect(tip()).toHaveTextContent("11 reports");
    fireEvent.pointerLeave(chart(), { pointerType: "mouse" });
    expect(tip()).toBeEmptyDOMElement();
  });

  it("has the same numbers as a table", () => {
    render(<DailyReportsChart days={days} />);
    const rows = within(screen.getByRole("table", { hidden: true })).getAllByRole("row", { hidden: true });
    expect(rows.map((row) => row.textContent)).toEqual([
      "DayReports", "Mon 7 Dec2", "Tue 8 Dec0", "Wed 9 Dec11", "Today so far1",
    ]);
  });
});

describe("DailyCleanlinessChart", () => {
  it("breaks the line on a day without reports instead of drawing a score for it", async () => {
    const { container } = render(<DailyCleanlinessChart days={days} />);
    expect(container.querySelectorAll(".chart-line")).toHaveLength(2);
    expect(container.querySelectorAll(".chart-dot")).toHaveLength(3);

    act(() => chart().focus());
    await userEvent.keyboard("{Home}{ArrowRight}");
    expect(tip()).toHaveTextContent("No reports" + "Tue 8 Dec");
  });

  it("names the band of the score it shows", () => {
    render(<DailyCleanlinessChart days={days} />);
    act(() => chart().focus());
    expect(tip()).toHaveTextContent("85/100" + "Clean · today so far");
  });
});

describe("PunchCard", () => {
  const counts = Array.from({ length: 7 }, () => Array<number>(24).fill(0));
  counts[3][22] = 4;
  counts[4][22] = 1;

  it("opens on the busiest hour and moves a day at a time with up and down", async () => {
    const user = userEvent.setup();
    render(<PunchCard counts={counts} />);
    await user.tab();
    expect(tip()).toHaveTextContent("4 reports" + "Thu 22:00");
    await user.keyboard("{ArrowDown}");
    expect(tip()).toHaveTextContent("1 report" + "Fri 22:00");
    await user.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}");
    expect(tip()).toHaveTextContent("0 reports" + "Sun 22:00");
  });

  it("draws bubbles by area, so four times the reports is twice the radius", () => {
    const { container } = render(<PunchCard counts={counts} />);
    const [four, one] = [...container.querySelectorAll(".punch")].map((c) => Number(c.getAttribute("r")));
    expect(four / one).toBeCloseTo(2);
  });
});

describe("StreetBandsRing", () => {
  it("lists every band with its share", () => {
    const street = (id: number, aiCleanlinessScore: number | null) => ({ id, aiCleanlinessScore }) as StreetSegmentDto;
    render(<StreetBandsRing streets={[street(1, 90), street(2, 79.6), street(3, 45), street(4, null)]} />);
    expect(screen.getAllByRole("listitem").map((li) => li.textContent)).toEqual([
      "Clean250%", "Mild litter00%", "Moderate waste125%", "Critical00%", "Not scored yet125%",
    ]);
  });
});

describe("PipelineFunnel", () => {
  const funnel = (totals: Partial<StatsDto>) => render(<PipelineFunnel stats={totals as StatsDto} />);

  it("says how each stage follows from the one before", () => {
    funnel({ totalReports: 67, totalHotspots: 34, totalOrders: 10, completedOrders: 5 });
    const stages = screen.getAllByRole("listitem");
    expect(stages[1]).toHaveTextContent("2.0 reports each");
    expect(stages[2]).toHaveTextContent("29% of hotspots");
    expect(stages[3]).toHaveTextContent("50% of orders");
  });

  it("copes with stages nothing has reached yet", () => {
    funnel({ totalReports: 1, totalHotspots: 0, totalOrders: 0, completedOrders: 0 });
    expect(screen.getAllByRole("listitem")[3]).toHaveTextContent("0% of orders");
  });
});

describe("LitterTypesChart", () => {
  it("turns the AI's tags into words", () => {
    render(<LitterTypesChart tags={[{ tag: "food_waste", reports: 3 }]} />);
    expect(screen.getByText("Food waste")).toBeInTheDocument();
  });
});
