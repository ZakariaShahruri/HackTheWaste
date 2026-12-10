import type { DayStats } from "../../api/types";
import { shortDay } from "../../lib/days";
import { MARGIN, dayX } from "./dayScale";
import { labelledIndexes } from "./geometry";

const DAY_LABEL_GAP = 52;

export function ValueAxis({ values, y, width }: { values: number[]; y: (value: number) => number; width: number }) {
  return values.map((value) => (
    <g key={value}>
      <line className="chart-grid" x1={MARGIN.left} x2={width - MARGIN.right} y1={y(value)} y2={y(value)} />
      <text className="chart-axis" x={MARGIN.left - 8} y={y(value)} dy="0.35em" textAnchor="end">
        {value}
      </text>
    </g>
  ));
}

/** Dates under a plot. The last day is always today in Leuven. */
export function DayAxis({ days, width, height }: { days: DayStats[]; width: number; height: number }) {
  const last = days.length - 1;
  const gap = dayX(1, days.length, width) - dayX(0, days.length, width);
  return labelledIndexes(days.length, gap, DAY_LABEL_GAP).map((i) => (
    <text key={i} className="chart-axis" x={dayX(i, days.length, width)} y={height - 6} textAnchor="middle">
      {i === last ? "Today" : shortDay(days[i].date)}
    </text>
  ));
}
