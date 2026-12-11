import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { expect, it, vi } from "vitest";
import LeaderboardPage from "./LeaderboardPage";

const { api } = vi.hoisted(() => ({ api: { leaderboard: vi.fn() } }));
vi.mock("../api/client", () => ({ api }));
vi.mock("../context/auth", () => ({ useAuth: () => ({ user: { facultyShortCode: "WIN" } }) }));

const clans = ["Thomas Morus", "VRG-Crimen", "Industria", "Wina"].map((name, i) => ({
  id: i, name, shortCode: name.slice(0, 3).toUpperCase(), color: "#1d4ed8", emoji: "", points: 400 - i * 100, rank: i + 1,
}));

it("puts the first three clans on the podium and every clan in the race, your own tinted", async () => {
  api.leaderboard.mockResolvedValue(clans);
  render(
    <MemoryRouter>
      <LeaderboardPage />
    </MemoryRouter>,
  );
  await screen.findByRole("heading", { name: "All 4 clans" });
  const [podium, race] = screen.getAllByRole("list").map((list) => within(list).getAllByRole("listitem"));

  expect(podium.map((li) => li.querySelector("strong")?.textContent)).toEqual(["Thomas Morus", "VRG-Crimen", "Industria"]);
  expect(race).toHaveLength(4);
  expect(race.filter((li) => li.hasAttribute("aria-current"))).toEqual([race[3]]);
});
