import { CircleCheck, MapPin } from "lucide-react";
import { useRef, useState } from "react";
import { Link } from "react-router";
import { api } from "../api/client";
import { errorMessage } from "../api/http";
import type { WorkOrderDto } from "../api/types";
import { AsyncContent } from "../components/AsyncContent";
import { Button } from "../components/Button";
import { CrewOnly } from "../components/CrewOnly";
import { HotspotMap } from "../components/Map/HotspotMap";
import { Panel } from "../components/Panel";
import { SegmentedControl } from "../components/SegmentedControl";
import { EmptyState, Skeleton } from "../components/States";
import { PriorityBadge, StatusBadge } from "../components/StatusBadge";
import { useToast } from "../context/toast";
import { useApi } from "../hooks/useApi";
import { hotspotName } from "../lib/hotspots";
import { timeAgo } from "../lib/time";
import { byUrgency, isDone } from "../lib/workOrders";
import "./WorkOrdersPage.css";

const POLL = { pollMs: 10_000 };

type Filter = "todo" | "done";

export default function WorkOrdersPage() {
  return (
    <CrewOnly title="Work orders" about="Crews see every job here and mark it done, which takes the hotspot off the map.">
      <WorkOrderQueue />
    </CrewOnly>
  );
}

function WorkOrderQueue() {
  const orders = useApi((signal) => api.workOrders(signal), POLL);
  const hotspots = useApi((signal) => api.hotspots(signal), POLL);
  const [filter, setFilter] = useState<Filter>("todo");
  const [busyId, setBusyId] = useState<number | null>(null);
  const queue = useRef<HTMLDivElement>(null);
  const toast = useToast();

  const todo = (orders.data ?? []).filter((o) => !isDone(o)).sort(byUrgency);
  const done = (orders.data ?? []).filter(isDone);
  const shown = { ...orders, data: orders.data && (filter === "todo" ? todo : done) };
  const jobSpots = (hotspots.data ?? []).filter((h) => todo.some((o) => o.hotspotId === h.id));

  const hotspotOf = (order: WorkOrderDto) => hotspots.data?.find((h) => h.id === order.hotspotId);
  const placeOf = (order: WorkOrderDto) => {
    const hotspot = hotspotOf(order);
    return hotspot ? hotspotName(hotspot) : workOrderRef(order);
  };

  const complete = async (order: WorkOrderDto) => {
    const place = placeOf(order);
    setBusyId(order.id);
    try {
      await api.completeWorkOrder(order.id);
      toast({ tone: "success", title: `${place} is done`, body: "The hotspot is off the map." });
      // The card is about to leave the list and would take the keyboard focus with it.
      queue.current?.focus();
      orders.refetch();
      hotspots.refetch();
    } catch (e) {
      toast({ tone: "error", title: `Couldn't complete ${place}`, body: errorMessage(e) });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Work orders</h1>
          <p className="muted page-subtitle">A spot with three reports gets a job for its district's crew.</p>
        </div>
      </div>

      <div className="split work-orders">
        <Panel
          title={filter === "todo" ? "Most urgent first" : "Newest first"}
          action={
            <SegmentedControl<Filter>
              label="Status"
              options={[
                { value: "todo", label: `To do (${todo.length})` },
                { value: "done", label: `Completed (${done.length})` },
              ]}
              value={filter}
              onChange={setFilter}
            />
          }
        >
          <div ref={queue} tabIndex={-1} className="work-order-queue">
            <AsyncContent
              state={shown}
              loading={<Skeleton count={5} className="work-order-skeleton" />}
              empty={
                filter === "todo" ? (
                  <EmptyState icon={CircleCheck} title="Nothing to do">The next spot with three reports shows up here.</EmptyState>
                ) : (
                  <EmptyState title="No jobs finished yet">Jobs you mark as done move here.</EmptyState>
                )
              }
            >
              {(list) => (
                <ul className="list">
                  {list.map((order) => (
                    <WorkOrder
                      key={order.id}
                      order={order}
                      place={placeOf(order)}
                      reportsNow={hotspotOf(order)?.reportCount}
                      busy={busyId === order.id}
                      onComplete={() => void complete(order)}
                    />
                  ))}
                </ul>
              )}
            </AsyncContent>
          </div>
        </Panel>

        <Panel title="Where the jobs are" className="work-order-map">
          <HotspotMap hotspots={jobSpots} />
        </Panel>
      </div>
    </div>
  );
}

const workOrderRef = (order: WorkOrderDto) => order.planonRef ?? `WO-${order.id}`;

interface WorkOrderProps {
  order: WorkOrderDto;
  place: string;
  /** The spot keeps collecting reports after the job is sent, while the summary stays as it was then. */
  reportsNow?: number;
  busy: boolean;
  onComplete: () => void;
}

function WorkOrder({ order, place, reportsNow, busy, onComplete }: WorkOrderProps) {
  const done = isDone(order);
  return (
    <li className="work-order">
      <div className="work-order-head">
        <h3>{place}</h3>
        {!done && <PriorityBadge priority={order.priority} />}
        <StatusBadge status={order.status} />
      </div>
      <p className="work-order-summary">{order.summary}</p>
      <p className="muted work-order-meta">
        <span className="mono">{workOrderRef(order)}</span> · <span>{order.crew ?? "No crew yet"}</span> ·{" "}
        <span>{done && order.completedAt ? `done ${timeAgo(order.completedAt)}` : `sent ${timeAgo(order.createdAt)}`}</span>
        {!done && reportsNow !== undefined && (
          <>
            {" "}· <span>{reportsNow} {reportsNow === 1 ? "report" : "reports"} now</span>
          </>
        )}
      </p>
      {!done && (
        <div className="row work-order-actions">
          <Button size="sm" loading={busy} onClick={onComplete}>
            {busy ? "Marking…" : "Mark as done"}
            <span className="visually-hidden">, {place}</span>
          </Button>
          {order.hotspotId && (
            <Link to={`/pro/map?hotspot=${order.hotspotId}`} className="btn btn-tertiary btn-sm">
              <MapPin size={16} aria-hidden />
              Show on map
              <span className="visually-hidden">, {place}</span>
            </Link>
          )}
        </div>
      )}
    </li>
  );
}
