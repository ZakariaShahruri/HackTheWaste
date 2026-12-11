import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "../api/client";
import type { StreetSegmentDto } from "../api/types";
import StreetsPage from "./StreetsPage";

const street = (id: number, name: string, district: string, aiCleanlinessScore: number, recentReportCount: number): StreetSegmentDto => ({
  id, name, district, aiCleanlinessScore, recentReportCount, lat: 50.88, lng: 4.7, lastEvaluatedAt: "2026-12-11T06:00:00Z",
});

const rowNames = () => within(screen.getByRole("table")).getAllByRole("row").slice(1).map((row) => within(row).getAllByRole("cell")[0].textContent);

describe("StreetsPage", () => {
  beforeEach(() => {
    vi.spyOn(api, "segments").mockResolvedValue([
      street(1, "Vaartkom", "Noord", 68, 3),
      street(2, "Oude Markt", "Centrum", 31, 7),
      street(3, "Bondgenotenlaan", "Centrum", 84, 9),
    ]);
    render(<StreetsPage />);
  });

  it("opens on the dirtiest streets and sorts by a column, then the other way round", async () => {
    await screen.findByRole("table");
    expect(rowNames()).toEqual(["Oude Markt", "Vaartkom", "Bondgenotenlaan"]);
    expect(screen.getByRole("columnheader", { name: "Score" })).toHaveAttribute("aria-sort", "ascending");

    const reports = screen.getByRole("button", { name: "Reports (72h)" });
    await userEvent.click(reports);
    expect(rowNames()[0]).toBe("Bondgenotenlaan");
    await userEvent.click(reports);
    expect(rowNames()[0]).toBe("Vaartkom");
  });

  it("narrows both the table and the chart to a district", async () => {
    await userEvent.click(await screen.findByRole("button", { name: "Centrum" }));
    expect(rowNames()).toEqual(["Oude Markt", "Bondgenotenlaan"]);
    expect(screen.getByText("streets").parentElement).toHaveTextContent("2");
  });
});
