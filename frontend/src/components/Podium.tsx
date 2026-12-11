import type { LeaderboardEntry } from "../api/types";
import { ClanLogo } from "./ClanLogo";
import { CountUp } from "./charts/CountUp";
import { Entrance } from "./charts/Entrance";
import "./Podium.css";

/** The three leading clans on their steps, first place in the middle. */
export function Podium({ entries }: { entries: LeaderboardEntry[] }) {
  return (
    <Entrance>
      <ol className="podium">
        {entries.slice(0, 3).map((e) => (
          <li key={e.id} className="podium-place">
            <ClanLogo code={e.shortCode} color={e.color} size={56} />
            <strong className="podium-name">{e.name}</strong>
            <span className="podium-points">
              <CountUp value={e.points} /> pts
            </span>
            <span className="podium-step" aria-hidden>
              {e.rank}
            </span>
          </li>
        ))}
      </ol>
    </Entrance>
  );
}
