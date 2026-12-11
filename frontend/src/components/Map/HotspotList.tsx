import { useState } from "react";
import type { HotspotDto } from "../../api/types";
import { hotspotName } from "../../lib/hotspots";
import { timeAgo } from "../../lib/time";
import { Button } from "../Button";
import { ScoreChip } from "../ScoreChip";
import { StatusBadge } from "../StatusBadge";

const SHOWN_FIRST = 8;

/** The map's hotspots as a list, which also makes them reachable by keyboard. */
export function HotspotList({ hotspots, onSelect }: { hotspots: HotspotDto[]; onSelect: (id: number) => void }) {
  const [all, setAll] = useState(false);
  return (
    <>
      <ul className="hotspot-list">
        {(all ? hotspots : hotspots.slice(0, SHOWN_FIRST)).map((h) => (
          <li key={h.id}>
            <button type="button" className="hotspot-row" onClick={() => onSelect(h.id)}>
              <span className="hotspot-row-text">
                <strong>{hotspotName(h)}</strong>
                <span className="muted">
                  {h.reportCount} {h.reportCount === 1 ? "report" : "reports"} · updated {timeAgo(h.lastUpdatedAt)}
                </span>
              </span>
              <StatusBadge status={h.status} />
              <ScoreChip score={h.cleanliness} />
            </button>
          </li>
        ))}
      </ul>
      {!all && hotspots.length > SHOWN_FIRST && (
        <Button variant="tertiary" size="sm" onClick={() => setAll(true)}>
          Show all {hotspots.length}
        </Button>
      )}
    </>
  );
}
