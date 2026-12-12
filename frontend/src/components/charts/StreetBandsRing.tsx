import type { CSSProperties } from "react";
import type { StreetSegmentDto } from "../../api/types";
import { bandColor, CLEANLINESS_BANDS, countByBand } from "../../lib/scores";
import { CountUp } from "./CountUp";
import { Entrance } from "./Entrance";
import "./StreetBandsRing.css";

const RADIUS = 66;
/** The gap between segments, in percent of the ring (about 2px). */
const GAP = 0.5;

/** How many streets are in each cleanliness band. The legend holds every value as text, so the ring itself is decorative. */
export function StreetBandsRing({ streets }: { streets: StreetSegmentDto[] }) {
  const bands = countByBand(streets).map(({ band, count }) => ({ band, count, share: (count / streets.length) * 100 }));
  const startOf = (i: number) => bands.slice(0, i).reduce((sum, { share }) => sum + share, 0);

  return (
    <Entrance className="ring-box">
      <div className="ring">
        <div className="ring-plot">
          <svg viewBox="0 0 160 160" aria-hidden>
            <circle className="ring-track" cx={80} cy={80} r={RADIUS} />
            {bands.map(({ band, share }, i) =>
              share === 0 ? null : (
                <circle
                  key={band.key}
                  className="ring-segment"
                  style={{ stroke: bandColor(band), "--i": i } as CSSProperties}
                  cx={80}
                  cy={80}
                  r={RADIUS}
                  pathLength={100}
                  strokeDasharray={`${share === 100 ? 100 : Math.max(0.5, share - GAP)} 100`}
                  transform={`rotate(${startOf(i) * 3.6 - 90} 80 80)`}
                />
              ),
            )}
          </svg>
          <div className="ring-total">
            <strong>
              <CountUp value={streets.length} duration={1100} />
            </strong>
            <span>streets</span>
          </div>
        </div>
        <ul className="ring-legend">
          {bands.map(({ band, count, share }, i) => (
            <li key={band.key} style={{ "--i": i } as CSSProperties}>
              <span className="ring-swatch" style={{ background: bandColor(band) }} aria-hidden />
              <span>{band.label}</span>
              <strong className="num">{count}</strong>
              <span className="muted num">{Math.round(share)}%</span>
            </li>
          ))}
        </ul>
      </div>
    </Entrance>
  );
}

/** The ring's shape while the streets load, laid out by the same rules, so nothing moves when they arrive. */
export function StreetBandsRingSkeleton() {
  return (
    <div className="ring-box" aria-hidden>
      <div className="ring">
        <div className="ring-plot skeleton ring-skeleton-plot" />
        <ul className="ring-legend">
          {CLEANLINESS_BANDS.map(({ key }) => (
            <li key={key}>
              <span className="skeleton ring-skeleton-line" />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
