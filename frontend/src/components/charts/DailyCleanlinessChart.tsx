import type { CSSProperties } from "react";
import type { DayStats } from "../../api/types";
import { fullDay } from "../../lib/days";
import { CLEANLINESS_BANDS, bandColor, cleanlinessBand } from "../../lib/scores";
import { ChartPlot } from "./ChartPlot";
import { DayAxis, ValueAxis } from "./axes";
import { MARGIN, dayAt, dayX } from "./dayScale";
import { runs, straightPath } from "./geometry";

const HEIGHT = 264;
const BASELINE = HEIGHT - MARGIN.bottom;
const BOUNDARIES = [0, ...CLEANLINESS_BANDS.map((band) => band.min).filter((min) => min > 0), 100];
/** Room for the band names beside the plot; on a narrow one the tooltip names the band instead. */
const NAMES_WIDTH = 104;
const NAMES_FROM = 460;

const y = (score: number) => MARGIN.top + ((100 - score) / 100) * (BASELINE - MARGIN.top);
const plotWidth = (width: number) => (width < NAMES_FROM ? width : width - NAMES_WIDTH);

/** The mean score of each day's reports, drawn over the four cleanliness bands. Days without reports leave a gap. */
export function DailyCleanlinessChart({ days }: { days: DayStats[] }) {
  const last = days.length - 1;
  const scored = days.filter((d) => d.cleanliness !== null);
  const newest = scored[scored.length - 1];
  const mean = (d: DayStats) => (d.cleanliness === null ? "No reports" : `${Math.round(d.cleanliness)}/100`);

  return (
    <ChartPlot
      summary={
        newest
          ? `Mean cleanliness score of each day's reports. ${fullDay(newest.date)}: ${mean(newest)}, ${cleanlinessBand(newest.cleanliness).label}.`
          : "Mean cleanliness score of each day's reports."
      }
      height={HEIGHT}
      count={days.length}
      nearest={({ x }, width) => dayAt(x, days.length, plotWidth(width))}
      tip={(i, width) => {
        const { date, cleanliness } = days[i];
        const day = i === last ? "today so far" : fullDay(date);
        return {
          x: dayX(i, days.length, plotWidth(width)),
          y: y(cleanliness ?? 50),
          value: mean(days[i]),
          label: cleanliness === null ? day : `${cleanlinessBand(cleanliness).label} · ${day}`,
        };
      }}
      table={{
        columns: ["Day", "Mean score", "Band", "Reports"],
        rows: days.map((d, i) => [
          i === last ? "Today so far" : fullDay(d.date),
          d.cleanliness === null ? "–" : Math.round(d.cleanliness),
          d.cleanliness === null ? "–" : cleanlinessBand(d.cleanliness).label,
          d.reports,
        ]),
      }}
    >
      {(fullWidth, active) => {
        const width = plotWidth(fullWidth);
        const x = (i: number) => dayX(i, days.length, width);
        return (
          <>
            {CLEANLINESS_BANDS.map((band, i) => {
              const ceiling = i === 0 ? 100 : CLEANLINESS_BANDS[i - 1].min;
              return (
                <g key={band.key}>
                  <rect
                    className="chart-band"
                    style={{ fill: bandColor(band), "--i": i } as CSSProperties}
                    x={MARGIN.left}
                    y={y(ceiling)}
                    width={Math.max(0, width - MARGIN.left - MARGIN.right)}
                    height={y(band.min) - y(ceiling)}
                  />
                  {fullWidth >= NAMES_FROM && (
                    <text className="chart-axis" x={width} y={(y(ceiling) + y(band.min)) / 2} dy="0.35em">
                      {band.label}
                    </text>
                  )}
                </g>
              );
            })}
            <ValueAxis values={BOUNDARIES} y={y} width={width} />
            <DayAxis days={days} width={width} height={HEIGHT} />
            {runs(days, (d) => d.cleanliness !== null).map((run) => (
              <path
                key={run[0].item.date}
                className="chart-line chart-line-neutral"
                style={{ "--from": run[0].index / days.length, "--share": run.length / days.length } as CSSProperties}
                d={straightPath(run.map(({ item, index }) => ({ x: x(index), y: y(item.cleanliness!) })))}
                pathLength={1}
              />
            ))}
            {active !== null && <line className="chart-crosshair" x1={x(active)} x2={x(active)} y1={MARGIN.top} y2={BASELINE} />}
            {days.map((d, i) =>
              d.cleanliness === null ? null : (
                <circle
                  key={d.date}
                  className="chart-dot"
                  style={{ fill: bandColor(cleanlinessBand(d.cleanliness)), "--i": i } as CSSProperties}
                  cx={x(i)}
                  cy={y(d.cleanliness)}
                  r={i === active ? 7 : 5}
                />
              ),
            )}
          </>
        );
      }}
    </ChartPlot>
  );
}
