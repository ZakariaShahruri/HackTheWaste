import { describe, expect, it } from "vitest";
import type { LeaderboardEntry } from "../api/types";
import { standingOf, topClans } from "./clans";

const clan = (shortCode: string, points: number, rank: number): LeaderboardEntry => ({
  id: rank, name: `Clan ${shortCode}`, shortCode, points, rank, color: "#1d4ed8", emoji: "",
});
const board = [clan("APO", 300, 1), clan("EKO", 250, 2), clan("VTK", 100, 3), clan("LRK", 0, 4)];

describe("standingOf", () => {
  it("says how far the next place is", () => {
    expect(standingOf(board, "VTK")).toEqual({ clan: board[2], next: { name: "Clan EKO", gap: 150 } });
  });

  it("says how far ahead the leader is", () => {
    expect(standingOf(board, "APO")).toEqual({ clan: board[0], lead: 50 });
    expect(standingOf([board[0]], "APO")).toEqual({ clan: board[0], lead: 300 });
  });

  it("is nothing without a clan, or for one that isn't on the board", () => {
    expect(standingOf(board, undefined)).toBeUndefined();
    expect(standingOf(board, "XXX")).toBeUndefined();
  });
});

describe("topClans", () => {
  const codes = (code?: string) => topClans(board, 2, code).map((e) => e.shortCode);

  it("adds the given clan when it's further down", () => {
    expect(codes("LRK")).toEqual(["APO", "EKO", "LRK"]);
    expect(codes("EKO")).toEqual(["APO", "EKO"]);
    expect(codes()).toEqual(["APO", "EKO"]);
  });
});
