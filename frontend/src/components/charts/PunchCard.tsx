import type { CSSProperties } from "react";
import { ChartPlot } from "./ChartPlot";
import type { Point } from "./geometry";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const HOURS = 24;
const LEFT = 36;
const ROW = 28;
const HEIGHT = WEEKDAYS.length * ROW + 24;
const MIN_RADIUS = 2.5;

const hourLabel = (hour: number) => `${String(hour).padStart(2, "0")}:00`;
const cellWidth = (width: number) => (width - LEFT) / HOURS;

function centre(index: number, width: number): Point {
  return { x: LEFT + ((index % HOURS) + 0.5) * cellWidth(width), y: (Math.floor(index / HOURS) + 0.5) * ROW };
}

function nearest({ x, y }: Point, width: number): number | null {
  const hour = Math.floor((x - LEFT) / cellWidth(width));
  const weekday = Math.floor(y / ROW);
  return hour >= 0 && hour < HOURS && weekday >= 0 && weekday < WEEKDAYS.length ? weekday * HOURS + hour : null;
}

/** When reports come in: a bubble per weekday and hour, its area in proportion to the number of reports. */
export function PunchCard({ counts }: { counts: number[][] }) {
  const cells = counts.flat();
  const max = Math.max(1, ...cells);
  const busiest = cells.indexOf(Math.max(...cells));
  const slot = (i: number) => `${WEEKDAYS[Math.floor(i / HOURS)]} ${hourLabel(i % HOURS)}`;
  const reports = (n: number) => `${n} ${n === 1 ? "report" : "reports"}`;

  return (
    <ChartPlot
      summary={`Reports by weekday and hour. The busiest hour is ${slot(busiest)} with ${reports(cells[busiest])}.`}
      height={HEIGHT}
      count={cells.length}
      start={busiest}
      columns={HOURS}
      nearest={nearest}
      tip={(i, width) => ({ ...centre(i, width), value: reports(cells[i]), label: slot(i) })}
      table={{
        columns: ["Hour of the week", "Reports"],
        rows: cells.flatMap((n, i) => (n > 0 ? [[slot(i), n]] : [])),
      }}
    >
      {(width, active) => {
        const cell = cellWidth(width);
        const largest = Math.min(cell, ROW) / 2 - 0.5;
        const every = cell < 16 ? 6 : 3;
        return (
          <>
            {WEEKDAYS.map((day, i) => (
              <g key={day}>
                <line className="chart-grid" x1={LEFT} x2={width} y1={(i + 0.5) * ROW} y2={(i + 0.5) * ROW} />
                <text className="chart-axis" x={0} y={(i + 0.5) * ROW} dy="0.35em">{day}</text>
              </g>
            ))}
            {Array.from({ length: HOURS / every }, (_, i) => (
              <text key={i} className="chart-axis" x={centre(i * every, width).x} y={HEIGHT - 4} textAnchor="middle">
                {String(i * every).padStart(2, "0")}h
              </text>
            ))}
            {cells.map((n, i) => {
              if (n === 0) return null;
              const { x, y } = centre(i, width);
              return (
                <circle
                  key={i}
                  className={`punch${i === active ? " punch-active" : ""}`}
                  style={{ "--wave": Math.floor(i / HOURS) + (i % HOURS) } as CSSProperties}
                  cx={x}
                  cy={y}
                  r={Math.max(MIN_RADIUS, largest * Math.sqrt(n / max))}
                />
              );
            })}
          </>
        );
      }}
    </ChartPlot>
  );
}
