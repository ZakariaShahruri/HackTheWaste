import { useContext, useLayoutEffect, useRef, type CSSProperties } from "react";
import type { LeaderboardEntry } from "../../api/types";
import { flashChange, prefersReducedMotion } from "../../lib/motion";
import { ClanLogo } from "../ClanLogo";
import { CountUp } from "./CountUp";
import { Entrance } from "./Entrance";
import { EnteredContext } from "./entered";
import "./ClanRace.css";

interface Props {
  entries: LeaderboardEntry[];
  /** The code of the clan to tint, usually the visitor's own. */
  highlight?: string;
}

/** Every clan as a bar of its points. When a poll brings new points, bars grow and overtaken clans slide past each other. */
export function ClanRace({ entries, highlight }: Props) {
  return (
    <Entrance className="race-box">
      <RaceList entries={entries} highlight={highlight} />
    </Entrance>
  );
}

function RaceList({ entries, highlight }: Props) {
  const list = useRace(entries);
  const max = Math.max(1, ...entries.map((e) => e.points));
  return (
    <ol className="race" ref={list}>
      {entries.map((e, i) => (
        <li key={e.id} className="race-row" aria-current={e.shortCode === highlight || undefined}>
          <span className={`race-rank num${e.rank <= 3 ? " top" : ""}`}>{e.rank}</span>
          <ClanLogo code={e.shortCode} color={e.color} size={32} />
          <span className="race-name">{e.name}</span>
          <span className="race-lane">
            <span className="race-bar" style={{ "--share": e.points / max, background: e.color } as CSSProperties} />
            <strong className="race-points">
              <CountUp value={e.points} duration={800} delay={i * 60} />
              <span className="visually-hidden"> points</span>
            </strong>
          </span>
        </li>
      ))}
    </ol>
  );
}

/** The race's rows while the clans load, laid out by the same rules, so nothing moves when they arrive. */
export function ClanRaceSkeleton({ rows }: { rows: number }) {
  return (
    <div className="race-box" aria-hidden>
      <ol className="race">
        {Array.from({ length: rows }, (_, i) => (
          <li key={i} className="race-row">
            <span className="race-rank" />
            <span className="skeleton race-skeleton-logo" />
            <span className="skeleton race-skeleton-name" />
            <span className="race-lane">
              <span className="skeleton race-bar race-skeleton-bar" />
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

interface Place {
  index: number;
  top: number;
  points: number;
  barWidth: number;
}

const EASE = "cubic-bezier(0.2, 0, 0, 1)";

/**
 * Animates the list between renders by script instead of CSS, because React
 * moves a row's element when it changes rank, and a moved element would start
 * its CSS animations over.
 */
function useRace(entries: LeaderboardEntry[]) {
  const list = useRef<HTMLOListElement>(null);
  const entered = useContext(EnteredContext);
  const places = useRef(new Map<number, Place>());

  useLayoutEffect(() => {
    if (!entered) return;
    const before = places.current;
    const now = new Map<number, Place>();
    const animated = !prefersReducedMotion();

    entries.forEach(({ id, points }, index) => {
      const row = list.current!.children[index] as HTMLElement;
      const bar = row.querySelector<HTMLElement>(".race-bar")!;
      const place: Place = { index, top: row.offsetTop, points, barWidth: bar.offsetWidth };
      now.set(id, place);
      if (!animated) return;

      const old = before.get(id);
      if (!old) {
        bar.animate({ width: ["0px", `${place.barWidth}px`] }, { duration: 800, delay: index * 60, easing: EASE, fill: "backwards" });
        return;
      }
      if (old.index !== index) {
        row.animate({ transform: [`translateY(${old.top - place.top}px)`, "none"] }, { duration: 420, easing: EASE });
      }
      if (old.points !== points) {
        bar.animate({ width: [`${old.barWidth}px`, `${place.barWidth}px`] }, { duration: 420, easing: EASE });
        flashChange(bar);
      }
    });
    places.current = now;
  }, [entries, entered]);

  return list;
}
