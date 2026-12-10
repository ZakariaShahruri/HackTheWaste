export interface Point {
  x: number;
  y: number;
}

/** Round axis values from 0 to at least `max`, in about four whole steps. */
export function ticks(max: number): number[] {
  const rough = Math.max(1, max / 4);
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 5, 10].map((m) => m * magnitude).find((s) => s >= rough) ?? rough;
  const count = Math.max(1, Math.ceil(max / step));
  return Array.from({ length: count + 1 }, (_, i) => i * step);
}

/** A curve through the points that never bulges past a value, unlike a plain spline. */
export function smoothPath(points: Point[]): string {
  return points
    .map(({ x, y }, i) => {
      if (i === 0) return `M${x},${y}`;
      const middle = (points[i - 1].x + x) / 2;
      return `C${middle},${points[i - 1].y} ${middle},${y} ${x},${y}`;
    })
    .join("");
}

export function straightPath(points: Point[]): string {
  return points.map(({ x, y }, i) => `${i === 0 ? "M" : "L"}${x},${y}`).join("");
}

/** The point at `turn` (0 = up, 0.25 = right) on a circle around `centre`. */
export function onCircle(centre: Point, radius: number, turn: number): Point {
  const angle = turn * 2 * Math.PI;
  return { x: centre.x + radius * Math.sin(angle), y: centre.y - radius * Math.cos(angle) };
}

/** A slice of a ring between two turns. Slices of half a turn or more aren't supported. */
export function ringSlice(centre: Point, inner: number, outer: number, from: number, to: number): string {
  const at = (radius: number, turn: number) => {
    const { x, y } = onCircle(centre, radius, turn);
    return `${x},${y}`;
  };
  return (
    `M${at(inner, from)}L${at(outer, from)}A${outer},${outer} 0 0 1 ${at(outer, to)}` +
    `L${at(inner, to)}A${inner},${inner} 0 0 0 ${at(inner, from)}Z`
  );
}

/** Splits a series at its gaps, so a day without data breaks the line instead of being drawn through. */
export function runs<T>(items: T[], hasValue: (item: T) => boolean): { item: T; index: number }[][] {
  const result: { item: T; index: number }[][] = [];
  let open = false;
  items.forEach((item, index) => {
    if (!hasValue(item)) {
      open = false;
      return;
    }
    if (!open) result.push([]);
    result[result.length - 1].push({ item, index });
    open = true;
  });
  return result;
}

/** Every nth index, counted back from the last, so labels at least `minGap` px apart always include the newest. */
export function labelledIndexes(count: number, gap: number, minGap: number): number[] {
  const every = Math.max(1, Math.ceil(minGap / Math.max(gap, 1)));
  return Array.from({ length: count }, (_, i) => i).filter((i) => (count - 1 - i) % every === 0);
}
