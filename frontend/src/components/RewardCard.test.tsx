import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { describe, expect, it, vi } from "vitest";
import type { RewardItemDto } from "../api/types";
import { RewardCard } from "./RewardCard";

const reward: RewardItemDto = {
  id: 7, title: "Stadsmagazijn Tour", description: "Behind the scenes", sponsor: "City of Leuven",
  category: "Experience", costPoints: 30, stock: 12,
};

function renderCard(points: number | null, stock = 12) {
  const onRedeem = vi.fn();
  render(
    <MemoryRouter>
      <RewardCard reward={{ ...reward, stock }} points={points} busy={false} onRedeem={onRedeem} />
    </MemoryRouter>,
  );
  return onRedeem;
}

describe("RewardCard", () => {
  it("asks for confirmation before spending points", async () => {
    const onRedeem = renderCard(30);

    await userEvent.click(screen.getByRole("button", { name: "Redeem" }));
    expect(onRedeem).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole("button", { name: "Spend 30 pts" }));
    expect(onRedeem).toHaveBeenCalledWith(reward);
  });

  it("can back out of the confirmation, without losing the keyboard's place", async () => {
    const onRedeem = renderCard(30);

    await userEvent.click(screen.getByRole("button", { name: "Redeem" }));
    expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");

    expect(screen.getByRole("button", { name: "Redeem" })).toHaveFocus();
    expect(onRedeem).not.toHaveBeenCalled();
  });

  it("says how many points are missing instead of showing a dead button", () => {
    renderCard(12);
    expect(screen.getByText("18 pts to go")).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("sends visitors to the login", () => {
    renderCard(null);
    expect(screen.getByRole("link", { name: "Log in to redeem" })).toHaveAttribute("href", "/login");
  });

  it("can't be redeemed once it's sold out, whatever the balance", () => {
    renderCard(500, 0);
    expect(screen.getByText("Sold out")).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
