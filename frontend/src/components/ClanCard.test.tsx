import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import type { FacultyDto, LeaderboardEntry } from "../api/types";
import { standingOf } from "../lib/clans";
import { ClanCard } from "./ClanCard";

const clans: FacultyDto[] = [
  { id: 1, name: "Ekonomika", shortCode: "EKO", color: "#10b981", emoji: "", members: 0, points: 147 },
  { id: 2, name: "Industria", shortCode: "IND", color: "#1e3a8a", emoji: "", members: 0, points: 321 },
];
const board: LeaderboardEntry[] = [
  { ...clans[1], rank: 1 },
  { ...clans[0], rank: 2 },
];

function Card({ start }: { start?: string }) {
  const [picked, setPicked] = useState(start);
  return (
    <MemoryRouter>
      <ClanCard clans={clans} standing={standingOf(board, picked)} picked={picked} isYours={picked === start} onPick={setPicked} />
    </MemoryRouter>
  );
}

describe("ClanCard", () => {
  it("asks for a clan first, then shows how it's doing", async () => {
    render(<Card />);
    expect(screen.getByRole("heading", { name: /pick your clan/i })).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "EKO" }));

    expect(screen.getByRole("heading", { name: "Ekonomika" })).toHaveFocus();
    expect(screen.getByText("174 pts behind Industria.")).toBeInTheDocument();
    expect(screen.queryByRole("group", { name: "Pick a clan" })).not.toBeInTheDocument();
  });

  it("keeps the clans behind a button once one is picked", async () => {
    render(<Card start="EKO" />);
    expect(screen.getByText("Your clan")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Switch clan" }));
    await userEvent.click(screen.getByRole("button", { name: "IND" }));

    expect(screen.getByRole("heading", { name: "Industria" })).toBeInTheDocument();
    expect(screen.getByText("Looking at")).toBeInTheDocument();
    expect(screen.getByText("In the lead by 174 pts.")).toBeInTheDocument();
  });

  it("doesn't ask a member to pick a clan while theirs is loading", () => {
    render(
      <MemoryRouter>
        <ClanCard clans={null} standing={null} picked="EKO" isYours onPick={() => {}} />
      </MemoryRouter>,
    );
    expect(screen.getByRole("heading", { name: "EKO" })).toBeInTheDocument();
    expect(screen.queryByRole("group", { name: "Pick a clan" })).not.toBeInTheDocument();
  });
});
