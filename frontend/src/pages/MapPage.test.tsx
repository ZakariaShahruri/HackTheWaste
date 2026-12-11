import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "../api/client";
import type { HotspotDto, StatsDto, WorkOrderDto } from "../api/types";
import MapPage from "./MapPage";

const hotspot = (id: number, label: string, cleanliness: number, status: HotspotDto["status"] = "OPEN"): HotspotDto => ({
  id, label, cleanliness, status, lat: 50.88, lng: 4.7 + id / 1000, reportCount: id,
  createdAt: "2026-12-10T06:00:00Z", lastUpdatedAt: "2026-12-11T06:00:00Z",
});

const stats = { days: [{ date: "2026-12-11", reports: 1, cleanliness: 50 }], reportsByWeekdayHour: [[1]] } as StatsDto;

function open(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <MapPage />
    </MemoryRouter>,
  );
}

describe("MapPage", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(api, "stats").mockResolvedValue(stats);
    vi.spyOn(api, "activeHotspots").mockResolvedValue([hotspot(1, "Parkstraat", 87), hotspot(7, "Oude Markt", 20, "DISPATCHED")]);
    vi.spyOn(api, "workOrders").mockResolvedValue([
      { id: 3, hotspotId: 7, planonRef: "PLN-1", status: "DISPATCHED", priority: "URGENT", crew: "Crew-Centrum", createdAt: "" } as WorkOrderDto,
    ]);
    vi.spyOn(api, "predictGrid").mockResolvedValue({ at: "", available: false, points: [] });
    vi.spyOn(api, "predictProfile").mockResolvedValue({ date: "", available: false, hours: [] });
  });

  it("lists the dirtiest hotspots first, and shows one with its work order", async () => {
    open("/pro/map");
    const rows = within(await screen.findByRole("list")).getAllByRole("button");
    expect(rows.map((row) => row.querySelector("strong")?.textContent)).toEqual(["Oude Markt", "Parkstraat"]);

    await userEvent.click(rows[0]);
    expect(screen.getByRole("heading", { name: "Oude Markt" })).toHaveFocus();
    expect(await screen.findByText("PLN-1")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "All hotspots" }));
    expect(screen.getByRole("heading", { name: "2 active, dirtiest first" })).toBeInTheDocument();
  });

  it("opens on the hotspot in the link", async () => {
    open("/pro/map?hotspot=1");
    expect(await screen.findByRole("heading", { name: "Parkstraat" })).toBeInTheDocument();
  });

  it("explains a link to a hotspot that is gone", async () => {
    open("/pro/map?hotspot=99");
    expect(await screen.findByText("This hotspot is off the map")).toBeInTheDocument();
  });

  it("only asks for a forecast once that layer is open", async () => {
    open("/pro/map");
    await screen.findByRole("list");
    expect(api.predictGrid).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole("button", { name: "Forecast" }));
    expect(api.predictGrid).toHaveBeenCalledOnce();
    expect(await screen.findAllByText("Forecast unavailable right now")).not.toHaveLength(0);
  });
});
