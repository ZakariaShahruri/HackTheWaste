/** Space around a plot for its axis labels. */
export const MARGIN = { left: 32, right: 12, top: 12, bottom: 26 };

export function dayX(index: number, count: number, width: number): number {
  return MARGIN.left + (index * (width - MARGIN.left - MARGIN.right)) / Math.max(1, count - 1);
}

/** The day nearest to a horizontal position. */
export function dayAt(x: number, count: number, width: number): number {
  const gap = (width - MARGIN.left - MARGIN.right) / Math.max(1, count - 1);
  return Math.min(count - 1, Math.max(0, Math.round((x - MARGIN.left) / gap)));
}
