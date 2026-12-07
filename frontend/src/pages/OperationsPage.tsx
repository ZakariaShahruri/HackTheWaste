import { CircleCheck } from "lucide-react";
import { useState } from "react";
import { api } from "../api/client";
import { errorMessage } from "../api/http";
import type { WorkOrderDto } from "../api/types";
import { useToast } from "../context/toast";
import { useApi } from "../hooks/useApi";
import { PriorityBadge, StatusBadge } from "../components/StatusBadge";
import { HotspotMap } from "../components/Map/HotspotMap";
import { AsyncContent } from "../components/AsyncContent";
import { EmptyState } from "../components/States";
import { Button } from "../components/Button";
import "./OperationsPage.css";

export default function OperationsPage() {
  const orders = useApi((signal) => api.workOrders(signal));
  const hotspots = useApi((signal) => api.activeHotspots(signal));
  const [busyId, setBusyId] = useState<number | null>(null);
  const toast = useToast();

  const complete = async (order: WorkOrderDto) => {
    const ref = workOrderRef(order);
    setBusyId(order.id);
    try {
      await api.completeWorkOrder(order.id);
      toast({ tone: "success", title: `${ref} completed`, body: "Its hotspot is resolved and leaves the map." });
      orders.refetch();
      hotspots.refetch();
    } catch (e) {
      toast({ tone: "error", title: `Couldn't complete ${ref}`, body: errorMessage(e) });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Crew operations queue</h1>
          <div className="muted page-subtitle">
            Dispatched via Planon · routed by district and cleanliness
          </div>
        </div>
      </div>

      <section className="split split-even">
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Active hotspots</div>
              <h2 className="card-heading">Targeted routing for cleaning crews & machinery</h2>
            </div>
          </div>
          <HotspotMap hotspots={hotspots.data ?? []} />
        </div>

        <div className="card">
          <div className="card-title">Work order queue</div>
          <div style={{ marginTop: 12 }}>
            <AsyncContent
              state={orders}
              empty={<EmptyState icon={CircleCheck} title="No work orders">Hotspots that reach three reports show up here.</EmptyState>}
            >
              {(list) => (
                <div className="stack">
                  {list.map((w) => (
                    <WorkOrderCard
                      key={w.id}
                      order={w}
                      busy={busyId === w.id}
                      onComplete={() => void complete(w)}
                    />
                  ))}
                </div>
              )}
            </AsyncContent>
          </div>
        </div>
      </section>
    </div>
  );
}

function workOrderRef(order: WorkOrderDto): string {
  return order.planonRef ?? `WO-${order.id}`;
}

function WorkOrderCard({ order: w, busy, onComplete }: { order: WorkOrderDto; busy: boolean; onComplete: () => void }) {
  return (
    <article className="work-order">
      <div className="spread work-order-head">
        <div>
          <div className="mono work-order-ref">{workOrderRef(w)}</div>
          <div className="muted work-order-time">{new Date(w.createdAt).toLocaleString("nl-BE")}</div>
        </div>
        <div className="row work-order-tags">
          <PriorityBadge priority={w.priority} />
          <StatusBadge status={w.status} />
        </div>
      </div>
      <div className="work-order-summary">{w.summary}</div>
      <div className="muted work-order-time">Crew: {w.crew ?? "unassigned"}</div>
      {w.status !== "COMPLETED" && (
        <Button size="sm" className="work-order-action" loading={busy} onClick={onComplete}>
          {busy ? "Marking…" : "Mark completed"}
        </Button>
      )}
    </article>
  );
}
