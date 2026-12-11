import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AuthUser, RewardItemDto } from "../api/types";
import { ToastProvider } from "../context/ToastContext";
import MarketplacePage from "./MarketplacePage";

const { api, auth } = vi.hoisted(() => ({
  api: { rewards: vi.fn(), myRedemptions: vi.fn(), redeemReward: vi.fn() },
  auth: { user: null as AuthUser | null, setPoints: vi.fn() },
}));
vi.mock("../api/client", () => ({ api }));
vi.mock("../context/auth", () => ({ useAuth: () => auth }));

const reward = (id: number, title: string, costPoints: number): RewardItemDto => ({
  id, title, costPoints, description: "", sponsor: "Velo", category: "Transport", stock: 5,
});
const voucher = { id: 1, rewardId: 2, title: "Day pass", sponsor: "Velo", voucherCode: "LG-TEST", costPoints: 60, redeemedAt: "2026-12-11T10:00:00Z" };

const section = (heading: string) => within(screen.getByRole("heading", { name: heading }).closest("section")!);

function renderPage() {
  render(
    <MemoryRouter>
      <ToastProvider>
        <MarketplacePage />
      </ToastProvider>
    </MemoryRouter>,
  );
}

describe("MarketplacePage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    auth.user = { id: 4, email: "an@kuleuven.be", role: "USER", points: 70, token: "t" };
    api.rewards.mockResolvedValue([reward(1, "Hoodie", 350), reward(2, "Day pass", 60)]);
    api.myRedemptions.mockResolvedValue([]);
  });

  it("puts what the points buy now above the rest", async () => {
    renderPage();
    expect(await screen.findByRole("heading", { name: "Yours right now" })).toBeInTheDocument();
    expect(section("Yours right now").getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual(["Day pass"]);
    expect(section("Keep collecting").getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual(["Hoodie"]);
  });

  it("hands over the voucher and keeps it on the page", async () => {
    api.redeemReward.mockResolvedValue({ redemption: voucher, pointsLeft: 10 });
    renderPage();
    await userEvent.click(await screen.findByRole("button", { name: "Redeem" }));
    api.myRedemptions.mockResolvedValue([voucher]);
    await userEvent.click(screen.getByRole("button", { name: "Spend 60 pts" }));

    expect(auth.setPoints).toHaveBeenCalledWith(10);
    expect(await screen.findByText("Day pass is yours")).toBeInTheDocument();
    expect(await screen.findByRole("link", { name: "My vouchers (1)" })).toHaveAttribute("href", "#vouchers");
    expect(section("My vouchers").getByText("LG-TEST")).toBeInTheDocument();
    expect(section("My vouchers").getByText(/11 Dec 2026/)).toBeInTheDocument();
  });

  it("shows visitors what there is and where to log in", async () => {
    auth.user = null;
    renderPage();
    expect(await screen.findByRole("heading", { name: "What your points buy" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Log in" })).toHaveAttribute("href", "/login");
    expect(api.myRedemptions).not.toHaveBeenCalled();
  });
});
