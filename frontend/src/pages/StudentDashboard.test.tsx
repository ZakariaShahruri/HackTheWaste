import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AuthUser } from "../api/types";
import StudentDashboard from "./StudentDashboard";

const { api, auth } = vi.hoisted(() => ({
  api: {
    faculties: vi.fn(),
    segments: vi.fn(),
    activeHotspots: vi.fn(),
    leaderboard: vi.fn(),
    rewards: vi.fn(),
  },
  auth: { user: null as AuthUser | null },
}));

vi.mock("../api/client", () => ({ api }));
vi.mock("../context/auth", () => ({ useAuth: () => auth }));
vi.mock("../components/Map/StudentMap", () => ({
  StudentMap: (props: { selectedFaculty?: string; pickedStreet?: { id: number }; reportedAt?: number[] | null }) => (
    <output>
      {props.selectedFaculty ?? "no clan"} / {props.pickedStreet?.id ?? "no street"} / {props.reportedAt?.join(",") ?? "no spot"}
    </output>
  ),
}));

const clan = { id: 1, name: "Ekonomika", shortCode: "EKO", color: "#10b981", emoji: "", points: 147 };
const street = (id: number, name: string, aiCleanlinessScore: number) => ({ id, name, aiCleanlinessScore, lat: 50.88, lng: 4.7 });

const renderAt = (path = "/student") =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <StudentDashboard />
    </MemoryRouter>,
  );

describe("StudentDashboard", () => {
  beforeEach(() => {
    localStorage.clear();
    auth.user = null;
    Element.prototype.scrollIntoView = vi.fn();
    api.faculties.mockResolvedValue([{ ...clan, members: 0 }]);
    api.leaderboard.mockResolvedValue([{ ...clan, rank: 1 }]);
    api.segments.mockResolvedValue([street(1, "Arenberg", 92), street(2, "Naamsestraat", 55), street(3, "Oude Markt", 31)]);
    api.activeHotspots.mockResolvedValue([{ id: 1 }]);
    api.rewards.mockResolvedValue([{ id: 1, title: "Coffee", costPoints: 30, stock: 5 }]);
  });

  it("shows a picked street on the map, dirtiest first in the list", async () => {
    renderAt();
    const rows = within(await screen.findByRole("list", { name: "Streets to clean up" })).getAllByRole("button");
    expect(rows.map((r) => r.querySelector("strong")?.textContent)).toEqual(["Oude Markt", "Naamsestraat"]);

    await userEvent.click(rows[0]);

    expect(screen.getByRole("status")).toHaveTextContent("no clan / 3 / no spot");
    expect(Element.prototype.scrollIntoView).toHaveBeenCalled();
  });

  it("opens on the spot in the address", async () => {
    renderAt("/student?spot=50.8785,4.7");
    expect(await screen.findByRole("status")).toHaveTextContent("50.8785,4.7");
    await vi.waitFor(() => expect(Element.prototype.scrollIntoView).toHaveBeenCalled());
  });

  it("starts from the account's clan and next reward", async () => {
    auth.user = { id: 4, email: "an@kuleuven.be", role: "USER", points: 10, token: "t", facultyShortCode: "EKO" };
    renderAt();
    expect(await screen.findByRole("heading", { name: "Ekonomika" })).toBeInTheDocument();
    expect(await screen.findByRole("progressbar", { name: "Next: Coffee" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Log in" })).not.toBeInTheDocument();
  });

  it("tells a visitor how to earn points", async () => {
    renderAt();
    expect(await screen.findByRole("link", { name: "Log in" })).toHaveAttribute("href", "/login");
    expect(api.rewards).not.toHaveBeenCalled();
  });
});
