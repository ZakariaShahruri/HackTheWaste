import { ArrowLeft } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { Link } from "react-router";
import { api } from "../../api/client";
import type { HotspotDto } from "../../api/types";
import { useApi } from "../../hooks/useApi";
import { hotspotName } from "../../lib/hotspots";
import { cleanlinessBand } from "../../lib/scores";
import { timeAgo } from "../../lib/time";
import { Button } from "../Button";
import { ScoreChip } from "../ScoreChip";
import { EmptyState } from "../States";
import { PriorityBadge, StatusBadge } from "../StatusBadge";

interface Props {
  /** Undefined when the linked hotspot is no longer on the map. */
  hotspot?: HotspotDto;
  onBack: () => void;
}

/** The selected hotspot, in place of the list. */
export function HotspotDetails({ hotspot, onBack }: Props) {
  const heading = useRef<HTMLHeadingElement>(null);
  const id = hotspot?.id;

  // Moves keyboard and screen reader users to what they picked, and scrolls to it on a phone.
  useEffect(() => heading.current?.focus(), [id]);

  return (
    <div className="hotspot-details">
      <Button variant="tertiary" size="sm" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden />
        All hotspots
      </Button>
      {hotspot ? (
        <>
          <h2 ref={heading} tabIndex={-1} className="side-title">{hotspotName(hotspot)}</h2>
          <dl className="details">
            <Detail label="Cleanliness">
              <ScoreChip score={hotspot.cleanliness} />
              <span aria-hidden>{cleanlinessBand(hotspot.cleanliness).label}</span>
            </Detail>
            <Detail label="Status"><StatusBadge status={hotspot.status} /></Detail>
            <Detail label="Reports">{hotspot.reportCount} at this spot</Detail>
            <Detail label="First report">{timeAgo(hotspot.createdAt)}</Detail>
            <Detail label="Last change">{timeAgo(hotspot.lastUpdatedAt)}</Detail>
            {hotspot.status === "DISPATCHED" && <WorkOrderDetails hotspotId={hotspot.id} />}
          </dl>
          {hotspot.status === "DISPATCHED" ? (
            <Link to="/pro/operations" className="btn btn-secondary btn-sm">Open work orders</Link>
          ) : (
            <p className="muted side-note">A crew is sent once a spot has three reports, unless they find it clean.</p>
          )}
        </>
      ) : (
        <EmptyState title="This hotspot is off the map">It has been cleaned up, or the nightly demo reset replaced it.</EmptyState>
      )}
    </div>
  );
}

function WorkOrderDetails({ hotspotId }: { hotspotId: number }) {
  const orders = useApi((signal) => api.workOrders(signal), { key: hotspotId });
  const order = orders.data?.find((o) => o.hotspotId === hotspotId);
  if (!order) return null;
  return (
    <>
      <Detail label="Work order"><span className="mono">{order.planonRef ?? "Pending"}</span></Detail>
      <Detail label="Priority"><PriorityBadge priority={order.priority} /></Detail>
      <Detail label="Crew">{order.crew ?? "Unassigned"}</Detail>
    </>
  );
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}
