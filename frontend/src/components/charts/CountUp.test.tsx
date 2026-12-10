import { act, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CountUp } from "./CountUp";
import { EnteredContext } from "./entered";

describe("CountUp", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal("matchMedia", () => ({ matches: false }));
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  const counter = (value: number, entered: boolean) => (
    <EnteredContext value={entered}>
      <CountUp value={value} duration={500} />
    </EnteredContext>
  );

  it("waits for its chart to enter, counts up, then carries on from the old value", () => {
    const { container, rerender } = render(counter(100, false));
    const shown = () => Number(container.querySelector("[aria-hidden]")!.textContent);
    act(() => vi.advanceTimersByTime(1000));
    expect(shown()).toBe(0);

    rerender(counter(100, true));
    act(() => vi.advanceTimersByTime(200));
    expect(shown()).toBeGreaterThan(0);
    expect(shown()).toBeLessThan(100);
    act(() => vi.advanceTimersByTime(400));
    expect(shown()).toBe(100);

    rerender(counter(110, true));
    act(() => vi.advanceTimersByTime(50));
    expect(shown()).toBeGreaterThanOrEqual(100);
    act(() => vi.advanceTimersByTime(500));
    expect(shown()).toBe(110);
  });

  it("gives screen readers the final number straight away", () => {
    const { container } = render(counter(100, false));
    expect(container.querySelector(".visually-hidden")).toHaveTextContent("100");
  });
});
