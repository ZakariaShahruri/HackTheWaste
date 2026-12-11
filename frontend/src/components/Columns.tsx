import type { ReactNode } from "react";
import { useWidth } from "../hooks/useWidth";
import "./Columns.css";

const GAP = 16;

interface Props {
  items: ReactNode[];
  /** Fits as many columns as can be at least this wide, in pixels. */
  minWidth: number;
}

/**
 * Cards of different heights, dealt over columns so there are no holes between
 * them. The order runs left to right, and adding more never moves a card
 * that's already there.
 */
export function Columns({ items, minWidth }: Props) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const count = width === 0 ? 0 : Math.max(1, Math.floor((width + GAP) / (minWidth + GAP)));
  return (
    <div ref={ref} className="columns" style={{ gap: GAP, minHeight: count === 0 ? "100vh" : undefined }}>
      {Array.from({ length: count }, (_, column) => (
        <div key={column} className="column" style={{ gap: GAP }}>
          {items.filter((_, i) => i % count === column)}
        </div>
      ))}
    </div>
  );
}
