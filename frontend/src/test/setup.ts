import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

export const TEST_CHART_WIDTH = 600;

/** jsdom has no layout, so everything counts as on screen... */
class ImmediateIntersectionObserver {
  constructor(private notify: (entries: { isIntersecting: boolean }[]) => void) {}
  observe() {
    this.notify([{ isIntersecting: true }]);
  }
  disconnect() {}
}

/** ...and charts get a fixed width. */
class FixedResizeObserver {
  constructor(private notify: (entries: { contentRect: { width: number } }[]) => void) {}
  observe() {
    this.notify([{ contentRect: { width: TEST_CHART_WIDTH } }]);
  }
  disconnect() {}
}

Object.assign(globalThis, {
  IntersectionObserver: ImmediateIntersectionObserver,
  ResizeObserver: FixedResizeObserver,
  // Reduced motion, so counters and bars start in their final state.
  matchMedia: (query: string) => ({
    matches: query.includes("prefers-reduced-motion"),
    addEventListener() {},
    removeEventListener() {},
  }),
});

afterEach(() => cleanup());
