import { useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { useWidth } from "../../hooks/useWidth";
import { Entrance } from "./Entrance";
import type { Point } from "./geometry";

export interface Tip extends Point {
  value: string;
  label: string;
}

export interface ChartTable {
  columns: string[];
  rows: (string | number)[][];
}

interface Props {
  /** What the chart shows and its main point, for screen readers. */
  summary: string;
  height: number;
  /** How many data points the pointer and the arrow keys can visit. */
  count: number;
  /** The point that gets the focus first, usually the newest. */
  start?: number;
  /** For grids: how many points the up and down arrows skip. */
  columns?: number;
  /** The data point nearest to a position in the plot, or null when there's none. */
  nearest: (at: Point, width: number) => number | null;
  tip: (index: number, width: number) => Tip;
  onPick?: (index: number) => void;
  table: ChartTable;
  children: (width: number, active: number | null) => ReactNode;
}

const TIP_HALF_WIDTH = 72;
const TIP_HEIGHT = 52;

/** The frame of an SVG chart: its size, entrance, tooltip, keyboard control and data table. */
export function ChartPlot({ summary, height, count, start = count - 1, columns, nearest, tip, onPick, table, children }: Props) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const [active, setActive] = useState<number | null>(null);
  const index = active !== null && active < count ? active : null;

  function locate(e: PointerEvent<HTMLDivElement>): number | null {
    const box = e.currentTarget.getBoundingClientRect();
    return nearest({ x: e.clientX - box.left, y: e.clientY - box.top }, width);
  }

  function onKeyDown(e: KeyboardEvent) {
    const from = index ?? start;
    const moves: Record<string, number | null> = {
      ArrowLeft: from - 1,
      ArrowRight: from + 1,
      Home: 0,
      End: count - 1,
      Escape: null,
      ...(columns && { ArrowUp: from - columns, ArrowDown: from + columns }),
    };
    if (e.key === "Enter" && index !== null) onPick?.(index);
    if (!(e.key in moves)) return;
    e.preventDefault();
    const to = moves[e.key];
    if (to === null || (to >= 0 && to < count)) setActive(to);
  }

  return (
    <Entrance className="chart">
      <div
        ref={ref}
        className="chart-plot"
        style={{ height }}
        // Not "img": screen readers only pass the arrow keys on to an application.
        role="application"
        aria-roledescription="chart"
        aria-label={`${summary} Use the arrow keys to read each value.`}
        tabIndex={0}
        data-pickable={onPick ? true : undefined}
        onPointerMove={(e) => setActive(locate(e))}
        onPointerDown={(e) => setActive(locate(e))}
        // A finger always leaves when it lifts; keep what it tapped on screen.
        onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}
        onClick={() => index !== null && onPick?.(index)}
        onFocus={() => setActive((current) => current ?? start)}
        onBlur={() => setActive(null)}
        onKeyDown={onKeyDown}
      >
        {width > 0 && (
          <svg width={width} height={height} aria-hidden>
            {children(width, index)}
          </svg>
        )}
      </div>
      {width > 0 && <ChartTip tip={index === null ? null : tip(index, width)} width={width} />}
      <DataTable table={table} />
    </Entrance>
  );
}

function ChartTip({ tip, width }: { tip: Tip | null; width: number }) {
  const left = tip && Math.min(width - TIP_HALF_WIDTH, Math.max(TIP_HALF_WIDTH, tip.x));
  const below = tip !== null && tip.y < TIP_HEIGHT;
  return (
    <div
      role="status"
      className={`chart-tip${below ? " chart-tip-below" : ""}`}
      hidden={!tip}
      style={tip ? { left: left!, top: tip.y } : undefined}
    >
      {tip && (
        <>
          <strong className="num">{tip.value}</strong>
          <span>{tip.label}</span>
        </>
      )}
    </div>
  );
}

function DataTable({ table }: { table: ChartTable }) {
  return (
    <details className="chart-data">
      <summary>View data</summary>
      <div className="chart-data-scroll">
        <table className="table">
          <thead>
            <tr>
              {table.columns.map((column) => (
                <th key={column} scope="col">{column}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row) => (
              <tr key={String(row[0])}>
                {row.map((cell, i) => (
                  <td key={table.columns[i]}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
