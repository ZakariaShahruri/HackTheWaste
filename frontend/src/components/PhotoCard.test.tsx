import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import type { FeedItemDto } from "../api/types";
import { PhotoCard } from "./PhotoCard";

const report: FeedItemDto = {
  id: 1,
  username: "Anonymous Leuvenaar",
  facultyShortCode: "ENG",
  facultyEmoji: "⚙️",
  facultyColor: "#2563eb",
  photoUrl: "/api/photos/abc",
  segmentName: "Oude Markt",
  cleanlinessScore: 32,
  tags: "cans, cups,",
  description: "Plastic cups and cans around the benches.",
  reportedAt: new Date(Date.now() - 5 * 60_000).toISOString(),
};

const renderCard = (changes: Partial<FeedItemDto> = {}) =>
  render(
    <MemoryRouter>
      <PhotoCard photo={{ ...report, ...changes }} />
    </MemoryRouter>,
  );

describe("PhotoCard", () => {
  it("opens its spot on the map", () => {
    renderCard({ lat: 50.8785, lng: 4.7 });
    expect(screen.getByRole("link", { name: "Oude Markt, show on the map" })).toHaveAttribute("href", "/student?spot=50.8785,4.7");
  });

  it("shows the photo, place, score, assessment and tags", () => {
    renderCard();

    expect(screen.getByRole("img", { name: "Litter report at Oude Markt" })).toHaveAttribute("src", "/api/photos/abc");
    expect(screen.getByText("Oude Markt")).toBeInTheDocument();
    expect(screen.getByText("32")).toBeInTheDocument();
    expect(screen.getByText("Plastic cups and cans around the benches.")).toBeInTheDocument();
    expect(screen.getAllByText(/^#/).map((t) => t.textContent)).toEqual(["#cans", "#cups"]);
    expect(screen.getByText("5m ago")).toBeInTheDocument();
  });

  it("says the AI is still pending when there's no score", () => {
    renderCard({ cleanlinessScore: undefined });

    expect(screen.getByText("AI pending")).toBeInTheDocument();
  });

  it("falls back to a placeholder when the photo doesn't load", () => {
    renderCard();

    fireEvent.error(screen.getByRole("img"));

    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });
});
