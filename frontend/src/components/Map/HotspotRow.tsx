import type { HotspotDto } from "../../api/types";
import { hotspotName } from "../../lib/hotspots";
import { timeAgo } from "../../lib/time";
import { ScoreChip } from "../ScoreChip";
import { StatusBadge } from "../StatusBadge";

/** A hotspot in a list, for inside the `list-row` button or link that opens it. */
export function HotspotRow({ hotspot: h }: { hotspot: HotspotDto }) {
  return (
    <>
      <span className="list-row-text">
        <strong>{hotspotName(h)}</strong>
        <span className="muted">
          {h.reportCount} {h.reportCount === 1 ? "report" : "reports"} · updated {timeAgo(h.lastUpdatedAt)}
        </span>
      </span>
      <StatusBadge status={h.status} />
      <ScoreChip score={h.cleanliness} />
    </>
  );
}
