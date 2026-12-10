import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ScoreGauge } from "./ScoreGauge";

describe("ScoreGauge", () => {
  it("is read as one sentence, not as a moving number", () => {
    render(<ScoreGauge score={35} />);
    expect(screen.getByRole("img")).toHaveAccessibleName("Cleanliness score 35 out of 100: Critical");
  });
});
