import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { LeaderboardEntry } from "../../api/types";
import { ClanRace, ClanRaceSkeleton } from "./ClanRace";

const clan = (id: number, name: string, points: number, rank: number): LeaderboardEntry => ({
  id, name, points, rank, shortCode: name.slice(0, 3).toUpperCase(), color: "#1d4ed8", emoji: "",
});

const before = [clan(1, "Industria", 300, 1), clan(2, "Apolloon", 250, 2), clan(3, "Ekonomika", 100, 3)];
const after = [clan(2, "Apolloon", 320, 1), clan(1, "Industria", 300, 2), clan(3, "Ekonomika", 100, 3)];

describe("ClanRace", () => {
  const animate = vi.fn();
  const animatedNames = () => animate.mock.contexts.map((el) => (el as HTMLElement).closest("li")?.querySelector(".race-name")?.textContent);

  beforeEach(() => {
    vi.stubGlobal("matchMedia", () => ({ matches: false }));
    Element.prototype.animate = animate;
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    animate.mockReset();
    Reflect.deleteProperty(Element.prototype, "animate");
  });

  it("grows every bar once", () => {
    const { rerender } = render(<ClanRace entries={before} />);
    expect(animate).toHaveBeenCalledTimes(3);

    rerender(<ClanRace entries={[...before]} />);
    expect(animate).toHaveBeenCalledTimes(3);
  });

  it("moves the clans that swapped places and flashes the one that scored", () => {
    const { rerender } = render(<ClanRace entries={before} />);
    animate.mockClear();
    rerender(<ClanRace entries={after} />);

    expect(animate.mock.calls.filter(([keyframes]) => "transform" in keyframes)).toHaveLength(2);
    const flashed = animate.mock.calls.findIndex(([keyframes]) => "outlineColor" in keyframes);
    expect(animatedNames()[flashed]).toBe("Apolloon");
    expect(animatedNames()).not.toContain("Ekonomika");
  });

  it("doesn't move anything for someone who asked for less motion", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    render(<ClanRace entries={before} />);
    expect(animate).not.toHaveBeenCalled();
    expect(screen.getAllByRole("listitem")[0]).toHaveTextContent("300");
  });
});

it("holds a row for every clan it will show while they load, hidden from screen readers", () => {
  const { container } = render(<ClanRaceSkeleton rows={5} />);
  expect(container.querySelectorAll(".race-row")).toHaveLength(5);
  expect(screen.queryByRole("list")).toBeNull();
});
