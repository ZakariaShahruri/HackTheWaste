import { useMemo, useState } from "react";
import { Link } from "react-router";
import { api } from "../api/client";
import { useApi } from "../hooks/useApi";
import { HotspotMap } from "../components/Map/HotspotMap";
import { PredictiveMap } from "../components/Map/PredictiveMap";
import { Sparkbar } from "../components/Sparkbar";
import { ScoreChip } from "../components/ScoreChip";
import { byNeed } from "../lib/scores";
import { PriorityBadge, StatusBadge } from "../components/StatusBadge";
import { AsyncContent } from "../components/AsyncContent";
import { EmptyState } from "../components/States";
import { FacultySwatch } from "../components/FacultySwatch";
import { Panel } from "../components/Panel";
import { SegmentedControl, type Segment } from "../components/SegmentedControl";

const POLL = { pollMs: 5000 };

type MapLayer = "live" | "forecast";

const MAP_LAYERS: Segment<MapLayer>[] = [
  { value: "live", label: "Live hotspots" },
  { value: "forecast", label: "Forecast" },
];

export default function ProfessionalDashboard() {
  const stats = useApi((signal) => api.stats(signal), POLL);
  // Resolved hotspots need no crew, so the live map leaves them out.
  const hotspots = useApi((signal) => api.activeHotspots(signal), POLL);
  const segments = useApi((signal) => api.segments(signal), POLL);
  const orders = useApi((signal) => api.workOrders(signal), POLL);
  const [district, setDistrict] = useState<string>("ALL");
  const [mapLayer, setMapLayer] = useState<MapLayer>("live");

  const districts = useMemo(() => {
    const set = new Set<string>();
    segments.data?.forEach((s) => s.district && set.add(s.district));
    return [{ value: "ALL", label: "All districts" }, ...Array.from(set, (d) => ({ value: d, label: d }))];
  }, [segments.data]);

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Operations Overview</h1>
          <div className="muted page-subtitle">
            Live cleanliness signals across Leuven
            {stats.lastUpdated && ` · updated ${stats.lastUpdated.toLocaleTimeString("nl-BE")}`}
          </div>
        </div>
        <Link to="/pro/operations" className="btn btn-secondary btn-sm">
          Operations queue
        </Link>
      </div>

      <section className="kpi-grid">
        <Kpi label="Reports filed" value={stats.data?.totalReports ?? "—"} sub="every report so far" />
        <Kpi label="Open hotspots" value={stats.data?.openHotspots ?? "—"} sub="waiting for a crew" />
        <Kpi
          label="Planon orders dispatched"
          value={stats.data?.dispatchedOrders ?? "—"}
          sub={`${stats.data?.completedOrders ?? 0} completed`}
        />
        <Kpi label="City AI cleanliness" value={stats.data?.avgCleanliness?.toFixed(1) ?? "—"} sub="0–100 weighted score" />
      </section>

      <Panel
        className="section"
        eyebrow={mapLayer === "live" ? "Live hotspots" : "Forecast · synthetic model"}
        title={mapLayer === "live" ? "Where to send crews now" : "Where litter is likely to build up"}
        action={<SegmentedControl label="Map layer" options={MAP_LAYERS} value={mapLayer} onChange={setMapLayer} />}
      >
        {mapLayer === "live" ? <HotspotMap hotspots={hotspots.data ?? []} /> : <PredictiveMap />}
      </Panel>

      <section className="split">
        <Panel as="div" eyebrow="Reports trend (7d)" action={<span className="muted table-sub">ingested signals</span>}>
          <Sparkbar data={stats.data?.reportsLast7Days ?? []} />
        </Panel>

        <Panel as="div" eyebrow="Top clusters">
          <AsyncContent
            state={stats}
            isEmpty={(s) => s.topHotspots.length === 0}
            empty={<EmptyState title="All clear" />}
          >
            {(s) => (
              <div className="stack">
                {s.topHotspots.slice(0, 5).map((h) => (
                  <div key={h.id} className="spread">
                    <div>
                      <div style={{ fontWeight: 600 }}>{h.label ?? "Hotspot"}</div>
                      <div className="muted table-sub">
                        {h.reportCount} reports · cleanliness {Math.round(h.cleanliness)}/100
                      </div>
                    </div>
                    <StatusBadge status={h.status} />
                  </div>
                ))}
              </div>
            )}
          </AsyncContent>
        </Panel>
      </section>

      <Panel
        className="section"
        eyebrow="AI cleanliness scores by segment"
        title="Streets ranked by current need"
        action={<SegmentedControl label="District" options={districts} value={district} onChange={setDistrict} />}
      >
        <AsyncContent state={segments} empty={<EmptyState title="No streets scored yet" />}>
          {(list) => (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Segment</th>
                    <th>District</th>
                    <th>Reports (72h)</th>
                    <th>Held by</th>
                    <th>AI score</th>
                  </tr>
                </thead>
                <tbody>
                  {list
                    .filter((s) => district === "ALL" || s.district === district)
                    .sort(byNeed)
                    .map((s) => (
                      <tr key={s.id}>
                        <td><strong>{s.name}</strong></td>
                        <td className="muted">{s.district ?? "—"}</td>
                        <td>{s.recentReportCount ?? 0}</td>
                        <td><FacultySwatch name={s.facultyName} color={s.facultyColor} /></td>
                        <td><ScoreChip score={s.aiCleanlinessScore} /></td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}
        </AsyncContent>
      </Panel>

      <Panel
        className="section"
        eyebrow="Recent Planon work orders"
        title="Auto-dispatched from clustered reports"
        action={
          <Link to="/pro/operations" className="btn btn-secondary btn-sm">
            See all
          </Link>
        }
      >
        <AsyncContent
          state={orders}
          empty={<EmptyState title="No work orders yet">Three reports at one spot dispatch a crew.</EmptyState>}
        >
          {(list) => (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Planon ref</th>
                    <th>Summary</th>
                    <th>Crew</th>
                    <th>Priority</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {list.slice(0, 6).map((w) => (
                    <tr key={w.id}>
                      <td className="mono">{w.planonRef ?? "PENDING"}</td>
                      <td>{w.summary}</td>
                      <td>{w.crew ?? "—"}</td>
                      <td><PriorityBadge priority={w.priority} /></td>
                      <td><StatusBadge status={w.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </AsyncContent>
      </Panel>
    </div>
  );
}

function Kpi({ label, value, sub }: { label: string; value: string | number; sub: string }) {
  return (
    <div className="panel">
      <div className="panel-eyebrow">{label}</div>
      <div className="kpi-value">{value}</div>
      <div className="kpi-sub">{sub}</div>
    </div>
  );
}
