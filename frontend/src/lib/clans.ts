import type { LeaderboardEntry } from "../api/types";

export interface Standing {
  clan: LeaderboardEntry;
  /** The clan just above, and the points it's ahead by. Missing for the leader. */
  next?: { name: string; gap: number };
  /** How far the leader is ahead of number two. */
  lead?: number;
}

/** Where a clan is on the leaderboard (best first), and what separates it from the next place. */
export function standingOf(board: LeaderboardEntry[], code: string | undefined): Standing | undefined {
  const at = board.findIndex((e) => e.shortCode === code);
  if (at === -1) return undefined;
  const clan = board[at];
  if (at > 0) return { clan, next: { name: board[at - 1].name, gap: board[at - 1].points - clan.points } };
  return { clan, lead: clan.points - (board[1]?.points ?? 0) };
}

/** The first `count` clans, and the given one too if it's further down. */
export function topClans(board: LeaderboardEntry[], count: number, code: string | undefined): LeaderboardEntry[] {
  return board.filter((e, i) => i < count || e.shortCode === code);
}
