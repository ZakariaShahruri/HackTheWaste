import { describe, expect, it } from "vitest";
import type { RewardItemDto } from "../api/types";
import { nextReward, splitByReach } from "./rewards";

const costing = (costPoints: number, stock = 3): RewardItemDto => ({
  id: costPoints, title: "Velo day pass", description: "", sponsor: "Velo", category: "Transport", costPoints, stock,
});

describe("splitByReach", () => {
  const rewards = [costing(200), costing(40, 0), costing(60), costing(30), costing(100)];
  const costs = (points: number) => {
    const { now, later } = splitByReach(rewards, points);
    return [now.map((r) => r.costPoints), later.map((r) => r.costPoints)];
  };

  it("puts what the points buy first, cheapest first, and sold out at the end", () => {
    expect(costs(60)).toEqual([[30, 60], [100, 200, 40]]);
  });

  it("has nothing within reach at zero points", () => {
    expect(costs(0)).toEqual([[], [30, 60, 100, 200, 40]]);
  });
});

describe("nextReward", () => {
  it("is the cheapest one still out of reach", () => {
    expect(nextReward([costing(200), costing(80), costing(30)], 57)?.costPoints).toBe(80);
  });

  it("skips what can be redeemed already or is sold out", () => {
    expect(nextReward([costing(57), costing(60, 0), costing(120)], 57)?.costPoints).toBe(120);
  });

  it("is nothing once every reward is affordable", () => {
    expect(nextReward([costing(57)], 57)).toBeUndefined();
  });
});
