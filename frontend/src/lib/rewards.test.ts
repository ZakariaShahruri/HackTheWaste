import { describe, expect, it } from "vitest";
import type { AuthUser, RewardItemDto } from "../api/types";
import { nextReward, redeemBlocker } from "./rewards";

const reward: RewardItemDto = {
  id: 1, title: "Velo day pass", description: "", sponsor: "Velo", category: "Transport",
  costPoints: 60, stock: 3,
};
const user = (points: number): AuthUser => ({ id: 1, email: "a@b.c", role: "USER", points, token: "t" });

describe("redeemBlocker", () => {
  it("lets a user with enough points redeem", () => {
    expect(redeemBlocker(reward, user(60))).toBeNull();
  });

  it("says how many points are missing", () => {
    expect(redeemBlocker(reward, user(45))).toBe("15 more pts needed");
  });

  it("asks visitors to log in", () => {
    expect(redeemBlocker(reward, null)).toBe("Log in to redeem");
  });

  it("puts sold out first, since nobody can get it", () => {
    expect(redeemBlocker({ ...reward, stock: 0 }, null)).toBe("Sold out");
    expect(redeemBlocker({ ...reward, stock: 0 }, user(500))).toBe("Sold out");
  });
});

describe("nextReward", () => {
  const costing = (costPoints: number, stock = 3) => ({ ...reward, costPoints, stock });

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
