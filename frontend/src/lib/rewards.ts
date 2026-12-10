import type { AuthUser, RewardItemDto } from "../api/types";

/** The cheapest reward in stock that these points don't buy yet. */
export function nextReward(rewards: RewardItemDto[], points: number): RewardItemDto | undefined {
  return rewards
    .filter((r) => r.stock > 0 && r.costPoints > points)
    .reduce<RewardItemDto | undefined>((best, r) => (best && best.costPoints <= r.costPoints ? best : r), undefined);
}

/** Why this user can't redeem this reward right now, or null if they can. */
export function redeemBlocker(reward: RewardItemDto, user: AuthUser | null): string | null {
  if (reward.stock <= 0) return "Sold out";
  if (!user) return "Log in to redeem";
  const missing = reward.costPoints - user.points;
  if (missing > 0) return `${missing} more pts needed`;
  return null;
}
