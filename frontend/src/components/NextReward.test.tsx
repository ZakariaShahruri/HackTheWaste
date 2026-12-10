import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { RewardItemDto } from "../api/types";
import { NextReward } from "./NextReward";

const reward = (id: number, title: string, costPoints: number): RewardItemDto => ({
  id, title, costPoints, description: "", sponsor: "", category: "Food", stock: 5,
});
const rewards = [reward(1, "Coffee", 30), reward(2, "Velo day pass", 60), reward(3, "Cinema ticket", 200)];

describe("NextReward", () => {
  it("shows how far the points are towards the next reward", () => {
    const { container } = render(<NextReward rewards={rewards} points={57} />);
    expect(screen.getByRole("progressbar", { name: "Next: Velo day pass" })).toHaveAttribute("aria-valuenow", "57");
    expect(screen.getByText(/^3 pts to go/)).toBeInTheDocument();
    expect(container.querySelectorAll(".next-reward-tick")).toHaveLength(1);
  });

  it("goes away once every reward is affordable", () => {
    const { container } = render(<NextReward rewards={rewards} points={500} />);
    expect(container).toBeEmptyDOMElement();
  });
});
