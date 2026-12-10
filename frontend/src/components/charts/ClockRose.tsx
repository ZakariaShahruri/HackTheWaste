import type { CSSProperties } from "react";
import type { HourPeak } from "../../api/types";
import { ChartPlot } from "./ChartPlot";
import { onCircle, ringSlice, type Point } from "./geometry";

const HEIGHT = 256;
const INNER = 20;
const OUTER = 106;
const PETAL_GAP = 0.003;
const RINGS = [0.5, 1];

const radius = (likelihood: number) => INNER + likelihood * (OUTER - INNER);
const centre = (width: number): Point => ({ x: width / 2, y: HEIGHT / 2 });
const hourLabel = (hour: number) => `${String(hour).padStart(2, "0")}:00`;
const percent = (likelihood: number) => `${Math.round(likelihood * 100)}%`;

function nearest(at: Point, width: number): number | null {
  const { x, y } = centre(width);
  const distance = Math.hypot(at.x - x, at.y - y);
  if (distance < INNER / 2 || distance > OUTER + 12) return null;
  const turn = Math.atan2(at.x - x, y - at.y) / (2 * Math.PI);
  return Math.floor(((turn + 1) % 1) * 24);
}

interface Props {
  hours: HourPeak[];
  selected: number;
  onSelect: (hour: number) => void;
}

/** A 24-hour clock of the forecast: the longer an hour's petal, the likelier litter is at the day's worst spot. */
export function ClockRose({ hours, selected, onSelect }: Props) {
  const worst = hours.reduce((a, b) => (b.likelihood > a.likelihood ? b : a));

  return (
    <ChartPlot
      summary={`Predicted litter likelihood for each hour. It peaks at ${hourLabel(worst.hour)} with ${percent(worst.likelihood)} near ${worst.near}. Press Enter to show an hour on the map.`}
      height={HEIGHT}
      count={hours.length}
      start={selected}
      nearest={nearest}
      tip={(i, width) => ({
        ...onCircle(centre(width), radius(hours[i].likelihood), (i + 0.5) / 24),
        value: percent(hours[i].likelihood),
        label: `${hourLabel(i)} near ${hours[i].near}`,
      })}
      onPick={onSelect}
      table={{
        columns: ["Hour", "Peak likelihood", "Near"],
        rows: hours.map((h) => [hourLabel(h.hour), percent(h.likelihood), h.near]),
      }}
    >
      {(width, active) => {
        const middle = centre(width);
        return (
          <>
            {RINGS.map((value) => (
              <circle key={value} className="chart-grid rose-ring" cx={middle.x} cy={middle.y} r={radius(value)} />
            ))}
            {hours.map(({ hour, likelihood }) => (
              <path
                key={hour}
                className={`rose-petal${hour === selected ? " rose-selected" : ""}${hour === active ? " rose-active" : ""}`}
                style={{ "--i": hour, transformOrigin: `${middle.x}px ${middle.y}px` } as CSSProperties}
                d={ringSlice(middle, INNER, radius(likelihood), hour / 24 + PETAL_GAP, (hour + 1) / 24 - PETAL_GAP)}
              />
            ))}
            {[0, 6, 12, 18].map((hour) => {
              const { x, y } = onCircle(middle, OUTER + 12, hour / 24);
              return (
                <text key={hour} className="chart-axis" x={x} y={y} dy="0.35em" textAnchor="middle">
                  {String(hour).padStart(2, "0")}
                </text>
              );
            })}
            {RINGS.map((value) => (
              <text key={value} className="chart-axis rose-scale" x={middle.x + 3} y={middle.y - radius(value) + 11}>
                {percent(value)}
              </text>
            ))}
          </>
        );
      }}
    </ChartPlot>
  );
}
