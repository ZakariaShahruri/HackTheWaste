import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ScoreChip } from "./ScoreChip";

describe("ScoreChip", () => {
  it("shows the rounded score on its band, named for screen readers", () => {
    render(<ScoreChip score={64.6} />);
    const chip = screen.getByTitle("Mild litter");

    expect(chip).toHaveTextContent("65, Mild litter");
    expect(chip).toHaveClass("badge-score-mild");
  });

  it("says when a street has no score yet", () => {
    render(<ScoreChip score={null} />);

    expect(screen.getByTitle("Not scored yet")).toHaveClass("badge-score-unscored");
  });
});
