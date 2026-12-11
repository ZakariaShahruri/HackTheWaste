import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import FeedPage from "./FeedPage";

const { api } = vi.hoisted(() => ({ api: { faculties: vi.fn(), feed: vi.fn(), stats: vi.fn() } }));
vi.mock("../api/client", () => ({ api }));

const report = (id: number) => ({ id, username: "Web reporter", segmentName: `Street ${id}`, cleanlinessScore: 40, reportedAt: "2026-12-11T10:00:00Z" });
const page = (ids: number[], last = true) => ({ content: ids.map(report), totalElements: ids.length, totalPages: 1, number: 0, last });

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <FeedPage />
    </MemoryRouter>,
  );

describe("FeedPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.faculties.mockResolvedValue([{ id: 1, name: "Ekonomika", shortCode: "EKO", color: "#10b981", emoji: "", members: 0, points: 0 }]);
    api.stats.mockResolvedValue({ topTags: [{ tag: "food_waste", reports: 9 }] });
    api.feed.mockResolvedValue(page([1, 2]));
  });

  it("shows every clan's reports next to what is reported most", async () => {
    renderAt("/feed");
    expect(await screen.findAllByRole("article")).toHaveLength(2);
    expect(screen.getByText("2 photo reports from all over Leuven, newest first")).toBeInTheDocument();
    expect(await screen.findByText("Food waste")).toBeInTheDocument();
  });

  it("narrows to the clan in the address, and back to all of them", async () => {
    api.feed.mockResolvedValue(page([2]));
    renderAt("/feed?clan=EKO");
    expect(await screen.findByText("1 photo report for Ekonomika, newest first")).toBeInTheDocument();
    expect(api.feed).toHaveBeenCalledWith(0, 12, "EKO", expect.anything());

    await userEvent.click(screen.getByRole("button", { name: "All clans" }));
    expect(api.feed).toHaveBeenLastCalledWith(0, 12, undefined, expect.anything());
  });

  it("adds the next page below what's already there", async () => {
    api.feed.mockResolvedValueOnce(page([1, 2], false));
    renderAt("/feed");
    api.feed.mockResolvedValue(page([3]));
    await userEvent.click(await screen.findByRole("button", { name: "Load more" }));
    expect(await screen.findByText(/Street 3/)).toBeInTheDocument();
    expect(screen.getAllByRole("article")).toHaveLength(3);
  });
});
