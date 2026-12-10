import type { CSSProperties } from "react";
import { CLEANLINESS_BANDS, bandColor, cleanlinessBand } from "../../lib/scores";
import { CountUp } from "./CountUp";
import { Entrance } from "./Entrance";
import { onCircle, ringSlice } from "./geometry";
import "./ScoreGauge.css";

const HUB = { x: 130, y: 128 };
const INNER = 88;
const OUTER = 104;
const BAND_GAP = 0.003;

/** A score on the half circle from 9 o'clock (0) to 3 o'clock (100). */
const turn = (score: number) => score / 200 - 0.25;

/** The AI's score on a photo: the needle sweeps up from 0 and settles in its band. */
export function ScoreGauge({ score }: { score: number }) {
  const band = cleanlinessBand(score);
  return (
    <Entrance className="gauge">
      <svg viewBox="0 0 260 140" role="img" aria-label={`Cleanliness score ${score} out of 100: ${band.label}`}>
        {CLEANLINESS_BANDS.map((b, i) => {
          const ceiling = i === 0 ? 100 : CLEANLINESS_BANDS[i - 1].min;
          return (
            <path
              key={b.key}
              className={b.key === band.key ? undefined : "gauge-other"}
              style={{ fill: bandColor(b) }}
              d={ringSlice(HUB, INNER, OUTER, turn(b.min) + BAND_GAP, turn(ceiling) - BAND_GAP)}
            />
          );
        })}
        {[0, 40, 60, 80, 100].map((mark) => {
          const { x, y } = onCircle(HUB, OUTER + 13, turn(mark));
          return (
            <text key={mark} className="chart-axis" x={x} y={y} dy="0.35em" textAnchor="middle">
              {mark}
            </text>
          );
        })}
        <g className="gauge-needle" style={{ "--turn": `${turn(score)}turn`, transformOrigin: `${HUB.x}px ${HUB.y}px` } as CSSProperties}>
          <path d={`M${HUB.x - 4},${HUB.y}L${HUB.x},${HUB.y - INNER + 10}L${HUB.x + 4},${HUB.y}Z`} />
          <circle cx={HUB.x} cy={HUB.y} r={7} />
        </g>
      </svg>
      <p className="gauge-score" aria-hidden>
        <strong>
          <CountUp value={score} duration={1100} />
        </strong>
        /100
      </p>
      <p className="gauge-label" aria-hidden>
        {band.label}
      </p>
    </Entrance>
  );
}
