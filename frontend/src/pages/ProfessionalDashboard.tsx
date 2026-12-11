import { Link } from "react-router";
import { api } from "../api/client";
import { useApi } from "../hooks/useApi";
import { DailyCleanlinessChart } from "../components/charts/DailyCleanlinessChart";
import { DailyReportsChart } from "../components/charts/DailyReportsChart";
import { LitterTypesChart } from "../components/charts/LitterTypesChart";
import { PipelineFunnel } from "../components/charts/PipelineFunnel";
import { StreetBandsRing } from "../components/charts/StreetBandsRing";
import { totalReports } from "../lib/days";
import { PriorityBadge, StatusBadge } from "../components/StatusBadge";
import { AsyncContent } from "../components/AsyncContent";
import { EmptyState } from "../components/States";
import { Panel } from "../components/Panel";

const POLL = { pollMs: 5000 };

const noRecentReports = (
  <EmptyState title="No reports in the last 14 days">New reports will show up here.</EmptyState>
);

export default function ProfessionalDashboard() {
  const stats = useApi((signal) => api.stats(signal), POLL);
  const segments = useApi((signal) => api.segments(signal), POLL);
  const orders = useApi((signal) => api.workOrders(signal), POLL);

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

      <section className="chart-grid-2">
        <Panel as="div" eyebrow="Last 14 days" title="Reports per day">
          <AsyncContent state={stats} isEmpty={(s) => totalReports(s.days) === 0} empty={noRecentReports}>
            {(s) => <DailyReportsChart days={s.days} />}
          </AsyncContent>
        </Panel>

        <Panel as="div" eyebrow="Last 14 days" title="How clean reported spots were">
          <AsyncContent state={stats} isEmpty={(s) => totalReports(s.days) === 0} empty={noRecentReports}>
            {(s) => <DailyCleanlinessChart days={s.days} />}
          </AsyncContent>
        </Panel>

        <Panel as="div" eyebrow="Right now" title="Streets by cleanliness">
          <AsyncContent state={segments} empty={<EmptyState title="No streets scored yet" />}>
            {(list) => <StreetBandsRing streets={list} />}
          </AsyncContent>
        </Panel>

        <Panel as="div" eyebrow="All reports so far" title="From report to clean street">
          <AsyncContent state={stats} isEmpty={(s) => s.totalReports === 0} empty={<EmptyState title="No reports yet" />}>
            {(s) => <PipelineFunnel stats={s} />}
          </AsyncContent>
        </Panel>

        <Panel as="div" eyebrow="Last 14 days" title="What people report">
          <AsyncContent state={stats} isEmpty={(s) => s.topTags.length === 0} empty={<EmptyState title="No litter types spotted yet" />}>
            {(s) => <LitterTypesChart tags={s.topTags} />}
          </AsyncContent>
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
