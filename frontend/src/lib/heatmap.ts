import type { PredictPoint } from "../api/types";
import type { Theme } from "./theme";

type Rgb = readonly [number, number, number];
type Rgba = [number, number, number, number];

/**
 * The forecast's sequential blues, weakest to strongest. Blue keeps predictions
 * apart from the measured cleanliness colours. On the dark basemap the ramp
 * ends light, so the likeliest spots are always the most visible.
 */
const FORECAST_BLUES: Record<Theme, readonly Rgb[]> = {
  light: [
    [156, 192, 234],
    [63, 114, 191],
    [27, 47, 107],
  ],
  dark: [
    [27, 47, 107],
    [63, 114, 191],
    [156, 192, 234],
  ],
};

/** The model's baseline is about 0.10 everywhere; only what rises above this is drawn. */
export const FORECAST_FLOOR = 0.12;
/** Where the blue is at its strongest. */
export const FORECAST_PEAK = 0.7;
const FULLY_OPAQUE_AT = 0.4;
const MAX_ALPHA = 0.8;

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** RGBA for a likelihood: transparent at the baseline, a deepening blue above it. */
export function heatPixel(likelihood: number, theme: Theme): Rgba {
  const [r, g, b] = blueAt(clamp01((likelihood - FORECAST_FLOOR) / (FORECAST_PEAK - FORECAST_FLOOR)), FORECAST_BLUES[theme]);
  const alpha = clamp01((likelihood - FORECAST_FLOOR) / (FULLY_OPAQUE_AT - FORECAST_FLOOR)) * MAX_ALPHA;
  return [Math.round(r), Math.round(g), Math.round(b), Math.round(alpha * 255)];
}

/** The colour at a point between the weakest (0) and strongest (1) blue. */
function blueAt(t: number, stops: readonly Rgb[]): Rgb {
  const scaled = t * (stops.length - 1);
  const i = Math.min(Math.floor(scaled), stops.length - 2);
  const f = scaled - i;
  const mix = (c: number) => stops[i][c] + f * (stops[i + 1][c] - stops[i][c]);
  return [mix(0), mix(1), mix(2)];
}

/** The legend's colour bar, sampled from the same scale as the map from the floor to the peak. */
export function forecastGradient(theme: Theme): string {
  const steps = 8;
  const stops = Array.from({ length: steps + 1 }, (_, i) => {
    const [r, g, b, a] = heatPixel(FORECAST_FLOOR + (i / steps) * (FORECAST_PEAK - FORECAST_FLOOR), theme);
    return `rgb(${r} ${g} ${b} / ${(a / 255).toFixed(2)}) ${(i / steps) * 100}%`;
  });
  return `linear-gradient(to right, ${stops.join(", ")})`;
}

export interface HeatGrid {
  width: number;
  height: number;
  /** Row-major RGBA, north row first, west column first. */
  pixels: Uint8ClampedArray<ArrayBuffer>;
  /** Outer edges of the cells, so each grid point sits at its pixel's centre. */
  bounds: { north: number; south: number; west: number; east: number };
}

/** Turns a regular forecast grid into one RGBA pixel per grid point. */
export function toHeatGrid(points: PredictPoint[], theme: Theme): HeatGrid | null {
  const lats = [...new Set(points.map((p) => p.lat))].sort((a, b) => b - a);
  const lngs = [...new Set(points.map((p) => p.lng))].sort((a, b) => a - b);
  if (lats.length < 2 || lngs.length < 2) return null;

  const row = new Map(lats.map((lat, i) => [lat, i]));
  const col = new Map(lngs.map((lng, i) => [lng, i]));
  const pixels = new Uint8ClampedArray(lats.length * lngs.length * 4);
  for (const p of points) {
    pixels.set(heatPixel(p.likelihood, theme), (row.get(p.lat)! * lngs.length + col.get(p.lng)!) * 4);
  }

  const halfLat = (lats[0] - lats[lats.length - 1]) / (lats.length - 1) / 2;
  const halfLng = (lngs[lngs.length - 1] - lngs[0]) / (lngs.length - 1) / 2;
  return {
    width: lngs.length,
    height: lats.length,
    pixels,
    bounds: {
      north: lats[0] + halfLat,
      south: lats[lats.length - 1] - halfLat,
      west: lngs[0] - halfLng,
      east: lngs[lngs.length - 1] + halfLng,
    },
  };
}
