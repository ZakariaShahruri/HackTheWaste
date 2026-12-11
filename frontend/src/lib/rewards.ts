import type { RewardItemDto } from "../api/types";

const inStock = (reward: RewardItemDto) => reward.stock > 0;

/** Rewards these points buy right now, and the rest with the sold-out ones last. Cheapest first in both. */
export function splitByReach(rewards: RewardItemDto[], points: number): { now: RewardItemDto[]; later: RewardItemDto[] } {
  const sorted = [...rewards].sort((a, b) => Number(inStock(b)) - Number(inStock(a)) || a.costPoints - b.costPoints);
  const canBuy = (r: RewardItemDto) => inStock(r) && r.costPoints <= points;
  return { now: sorted.filter(canBuy), later: sorted.filter((r) => !canBuy(r)) };
}

/** The cheapest reward in stock that these points don't buy yet. */
export function nextReward(rewards: RewardItemDto[], points: number): RewardItemDto | undefined {
  return splitByReach(rewards, points).later.find(inStock);
}
