import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { Kpi, TrendNote } from "./Kpi";

const note = (now: number, before: number, goodWhen?: "up" | "down") =>
  render(<TrendNote trend={{ now, before }} goodWhen={goodWhen} than="a week ago" />).container;

describe("TrendNote", () => {
  it("says how much changed, and in which direction", () => {
    expect(note(12, 9)).toHaveTextContent("3 more than a week ago");
    expect(note(9, 12)).toHaveTextContent("3 fewer than a week ago");
    expect(note(9, 9)).toHaveTextContent("Same as a week ago");
  });

  it("only calls a change good or bad when told which way is good", () => {
    expect(note(12, 9).querySelector(".kpi-good, .kpi-bad")).toBeNull();
    expect(note(12, 9, "down").querySelector("span.kpi-bad")).toHaveTextContent("3 more");
    expect(note(12, 9, "up").querySelector("span.kpi-good")).toHaveTextContent("3 more");
  });
});

describe("Kpi", () => {
  it("is one link to the page behind the number", () => {
    render(
      <MemoryRouter>
        <Kpi label="Hotspots to clean" value={29} to="/pro/map">19 more than a week ago</Kpi>
      </MemoryRouter>,
    );
    expect(screen.getByRole("link")).toHaveAttribute("href", "/pro/map");
    expect(screen.getByRole("link")).toHaveTextContent("29");
  });

  it("shows no number until it has loaded", () => {
    render(<Kpi label="Reports" value={null} />);
    expect(screen.queryByText("0")).toBeNull();
  });
});
