import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { HourPeak } from "../../api/types";
import { TEST_CHART_WIDTH } from "../../test/setup";
import { ClockRose } from "./ClockRose";

describe("ClockRose", () => {
  const hours: HourPeak[] = Array.from({ length: 24 }, (_, hour) => ({
    hour,
    likelihood: hour === 23 ? 0.86 : 0.3,
    near: hour === 23 ? "Oude Markt" : "the station",
  }));

  it("says when and where the day peaks", () => {
    render(<ClockRose hours={hours} selected={9} onSelect={() => {}} />);
    expect(screen.getByRole("application")).toHaveAccessibleName(/peaks at 23:00 with 86% near Oude Markt/);
  });

  it("picks the hour under the pointer or the one reached by keyboard", async () => {
    const onSelect = vi.fn();
    render(<ClockRose hours={hours} selected={9} onSelect={onSelect} />);

    // Right of the centre is 6 o'clock in the morning on a 24-hour dial.
    fireEvent.pointerMove(screen.getByRole("application"), { clientX: TEST_CHART_WIDTH / 2 + 60, clientY: 132 });
    fireEvent.click(screen.getByRole("application"));
    expect(onSelect).toHaveBeenLastCalledWith(6);

    await userEvent.keyboard("{Tab}{ArrowRight}{Enter}");
    expect(onSelect).toHaveBeenCalledTimes(2);
  });
});
