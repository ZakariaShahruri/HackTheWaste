import { describe, expect, it } from "vitest";
import { FORECAST_FLOOR, FORECAST_PEAK, forecastGradient, heatPixel, toHeatGrid } from "./heatmap";

const middle = (FORECAST_FLOOR + FORECAST_PEAK) / 2;

describe("heatPixel", () => {
  it("leaves the model's baseline transparent", () => {
    expect(heatPixel(0.1, "light")[3]).toBe(0);
  });

  it("is the deepest blue at full strength for a very likely spot", () => {
    expect(heatPixel(0.9, "light")).toEqual([27, 47, 107, 204]);
  });

  it("ends on the light blue on the dark basemap, so the likeliest spots stand out", () => {
    expect(heatPixel(0.9, "dark").slice(0, 3)).toEqual([156, 192, 234]);
  });

  it("is the middle blue halfway up the scale", () => {
    expect(heatPixel(middle, "light").slice(0, 3)).toEqual([63, 114, 191]);
  });

  it("gets stronger as the likelihood rises", () => {
    const alphas = [0.15, 0.25, 0.35].map((l) => heatPixel(l, "light")[3]);
    expect(alphas).toEqual([...alphas].sort((a, b) => a - b));
    expect(new Set(alphas).size).toBe(3);
  });
});

describe("forecastGradient", () => {
  it("runs from clear at the floor to the strongest blue at the peak", () => {
    const gradient = forecastGradient("light");

    expect(gradient).toMatch(/^linear-gradient\(to right, rgb\(156 192 234 \/ 0\.00\) 0%,/);
    expect(gradient).toMatch(/rgb\(27 47 107 \/ 0\.80\) 100%\)$/);
  });
});

describe("toHeatGrid", () => {
  const grid = [
    { lat: 50.86, lng: 4.68, likelihood: 0.1 },
    { lat: 50.86, lng: 4.7, likelihood: 0.1 },
    { lat: 50.88, lng: 4.68, likelihood: 0.9 },
    { lat: 50.88, lng: 4.7, likelihood: 0.1 },
  ];

  it("puts the north-west point in the first pixel, whatever the order", () => {
    const heat = toHeatGrid([...grid].reverse(), "light")!;

    expect([heat.width, heat.height]).toEqual([2, 2]);
    expect(Array.from(heat.pixels.slice(0, 4))).toEqual(heatPixel(0.9, "light"));
    expect(heat.pixels[7]).toBe(0);
  });

  it("extends the bounds half a cell past the outer points", () => {
    const { bounds } = toHeatGrid(grid, "light")!;

    expect(bounds.north).toBeCloseTo(50.89);
    expect(bounds.south).toBeCloseTo(50.85);
    expect(bounds.west).toBeCloseTo(4.67);
    expect(bounds.east).toBeCloseTo(4.71);
  });

  it("needs at least a 2×2 grid", () => {
    expect(toHeatGrid([], "light")).toBeNull();
    expect(toHeatGrid(grid.slice(0, 2), "light")).toBeNull();
  });
});
