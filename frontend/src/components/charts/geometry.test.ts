import { describe, expect, it } from "vitest";
import { labelledIndexes, onCircle, runs, smoothPath, ticks } from "./geometry";

describe("ticks", () => {
  it("steps in round numbers up to at least the maximum", () => {
    expect(ticks(18)).toEqual([0, 5, 10, 15, 20]);
    expect(ticks(7)).toEqual([0, 2, 4, 6, 8]);
    expect(ticks(130)).toEqual([0, 50, 100, 150]);
  });

  it("never splits a report into fractions", () => {
    expect(ticks(0)).toEqual([0, 1]);
    expect(ticks(2)).toEqual([0, 1, 2]);
  });
});

describe("runs", () => {
  const series = (...values: (number | null)[]) => runs(values, (v) => v !== null).map((run) => run.map((p) => p.index));

  it("breaks the line at days without data", () => {
    expect(series(5, 6, null, null, 7, 8)).toEqual([[0, 1], [4, 5]]);
    expect(series(null, 5, null)).toEqual([[1]]);
    expect(series(null)).toEqual([]);
  });
});

describe("labelledIndexes", () => {
  it("thins the labels out but always keeps the newest", () => {
    expect(labelledIndexes(14, 60, 52)).toHaveLength(14);
    expect(labelledIndexes(14, 20, 52)).toEqual([1, 4, 7, 10, 13]);
  });
});

describe("smoothPath", () => {
  it("keeps each bend between the two values it connects", () => {
    expect(smoothPath([{ x: 0, y: 10 }, { x: 10, y: 2 }])).toBe("M0,10C5,10 5,2 10,2");
  });
});

describe("onCircle", () => {
  it("starts at the top and goes clockwise, like a clock", () => {
    const centre = { x: 50, y: 50 };
    expect(onCircle(centre, 10, 0)).toEqual({ x: 50, y: 40 });
    const threeOClock = onCircle(centre, 10, 0.25);
    expect(threeOClock.x).toBeCloseTo(60);
    expect(threeOClock.y).toBeCloseTo(50);
  });
});
