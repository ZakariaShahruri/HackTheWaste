import { useId } from "react";
import type { DayStats } from "../../api/types";
import { fullDay, totalReports } from "../../lib/days";
import { ChartPlot } from "./ChartPlot";
import { DayAxis, ValueAxis } from "./axes";
import { MARGIN, dayAt, dayX } from "./dayScale";
import { smoothPath, ticks } from "./geometry";

const HEIGHT = 220;
const BASELINE = HEIGHT - MARGIN.bottom;

const plural = (reports: number) => (reports === 1 ? "report" : "reports");

/** Reports filed per day: the line draws in, the area rises, and the newest day pulses. */
export function DailyReportsChart({ days }: { days: DayStats[] }) {
  const gradient = useId();
  const last = days.length - 1;
  const axis = ticks(Math.max(...days.map((d) => d.reports)));
  const top = axis[axis.length - 1];
  const y = (reports: number) => BASELINE - (reports / top) * (BASELINE - MARGIN.top);
  const name = (i: number) => (i === last ? "today so far" : fullDay(days[i].date));
  const busiest = days.reduce((a, b) => (b.reports > a.reports ? b : a));

  return (
    <ChartPlot
      summary={`${totalReports(days)} reports in the last ${days.length} days, most on ${fullDay(busiest.date)} with ${busiest.reports}.`}
      height={HEIGHT}
      count={days.length}
      nearest={({ x }, width) => dayAt(x, days.length, width)}
      tip={(i, width) => ({
        x: dayX(i, days.length, width),
        y: y(days[i].reports),
        value: `${days[i].reports} ${plural(days[i].reports)}`,
        label: name(i),
      })}
      table={{ columns: ["Day", "Reports"], rows: days.map((d, i) => [i === last ? "Today so far" : fullDay(d.date), d.reports]) }}
    >
      {(width, active) => {
        const points = days.map((d, i) => ({ x: dayX(i, days.length, width), y: y(d.reports) }));
        const line = smoothPath(points);
        const highlighted = points[active ?? last];
        return (
          <>
            <defs>
              <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" className="chart-area-top" />
                <stop offset="1" className="chart-area-bottom" />
              </linearGradient>
            </defs>
            <ValueAxis values={axis} y={y} width={width} />
            <DayAxis days={days} width={width} height={HEIGHT} />
            <path className="chart-area" d={`${line}L${points[last].x},${BASELINE}L${points[0].x},${BASELINE}Z`} fill={`url(#${gradient})`} />
            <path className="chart-line" d={line} pathLength={1} />
            {active !== null && (
              <line className="chart-crosshair" x1={highlighted.x} x2={highlighted.x} y1={MARGIN.top} y2={BASELINE} />
            )}
            <circle className="chart-pulse" cx={points[last].x} cy={points[last].y} r={5} />
            <circle className="chart-highlight" cx={highlighted.x} cy={highlighted.y} r={5} />
          </>
        );
      }}
    </ChartPlot>
  );
}
