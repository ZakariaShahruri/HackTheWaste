import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { expect, it, vi } from "vitest";
import LandingPage from "./LandingPage";

vi.mock("../api/client", () => ({
  api: {
    stats: () => Promise.resolve({ totalReports: 67, openHotspots: 9, avgCleanliness: 71.6 }),
    leaderboard: () =>
      Promise.resolve([{ id: 1, name: "Vlaamse Technische Kring", shortCode: "VTK", color: "#123456", emoji: "", points: 840, rank: 1 }]),
    feed: () => Promise.resolve({ content: [], totalElements: 0, totalPages: 0, number: 0, last: true }),
  },
}));

it("shows the live numbers, each linking to the page behind it", async () => {
  render(
    <MemoryRouter>
      <LandingPage />
    </MemoryRouter>,
  );

  const live = screen.getByRole("region", { name: "Live from Leuven" });
  const tile = (name: RegExp) => within(live).getByRole("link", { name });

  expect(await within(live).findByText("Vlaamse Technische Kring")).toBeInTheDocument();
  expect(tile(/^Reports/)).toHaveAttribute("href", "/feed");
  expect(tile(/^Hotspots to clean/)).toHaveAttribute("href", "/pro/map");
  expect(tile(/^City cleanliness/)).toHaveTextContent("Mild litter, on average");
  expect(tile(/^Top clan/)).toHaveAttribute("href", "/student/leaderboard");
  expect(screen.getByText("No reports yet")).toBeInTheDocument();
});
