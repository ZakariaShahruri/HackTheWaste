import { ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { api } from "../api/client";
import type { HotspotDto, WorkOrderDto } from "../api/types";
import { AsyncContent } from "../components/AsyncContent";
import { DailyCleanlinessChart } from "../components/charts/DailyCleanlinessChart";
import { DailyReportsChart } from "../components/charts/DailyReportsChart";
import { LitterTypesChart } from "../components/charts/LitterTypesChart";
import { PipelineFunnel } from "../components/charts/PipelineFunnel";
import { StreetBandsRing, StreetBandsRingSkeleton } from "../components/charts/StreetBandsRing";
import { Kpi, TrendNote } from "../components/Kpi";
import { HotspotRow } from "../components/Map/HotspotRow";
import { Panel } from "../components/Panel";
import { EmptyState, Skeleton } from "../components/States";
import { PriorityBadge, StatusBadge } from "../components/StatusBadge";
import { useApi } from "../hooks/useApi";
import { totalReports } from "../lib/days";
import { hotspotName } from "../lib/hotspots";
import { cleanlinessBand } from "../lib/scores";
import { timeAgo } from "../lib/time";
import { activeTrend, cleanedTrend, reportTrend } from "../lib/trends";
import "./OverviewPage.css";

const POLL = { pollMs: 5000 };
const ORDERS_SHOWN = 5;

const noRecentReports = (
  <EmptyState title="No reports in the last 14 days">New reports will show up here.</EmptyState>
);

const chartLoading = <Skeleton count={1} className="chart-skeleton" />;

export default function OverviewPage() {
  const stats = useApi((signal) => api.stats(signal), POLL);
  // Cleaned-up hotspots included: the trends are worked out from them.
  const hotspots = useApi((signal) => api.hotspots(signal), POLL);
  const segments = useApi((signal) => api.segments(signal), POLL);
  const orders = useApi((signal) => api.workOrders(signal), POLL);

  const now = hotspots.lastUpdated?.getTime() ?? 0;
  const reports = stats.data && reportTrend(stats.data.days);
  const active = hotspots.data && activeTrend(hotspots.data, now);
  const cleaned = hotspots.data && cleanedTrend(hotspots.data, now);

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Overview</h1>
          <p className="muted page-subtitle">
            Leuven right now
            {stats.lastUpdated && ` · updated ${stats.lastUpdated.toLocaleTimeString("nl-BE")}`}
          </p>
        </div>
      </div>

      <section className="kpi-grid" aria-label="Key figures">
        <Kpi label="Reports, last 7 days" value={reports && reports.now}>
          {reports && <TrendNote trend={reports} than="the week before" />}
        </Kpi>
        <Kpi label="Hotspots to clean" value={active && active.now} to="/pro/map">
          {active && <TrendNote trend={active} goodWhen="down" than="a week ago" />}
        </Kpi>
        <Kpi label="Cleaned, last 7 days" value={cleaned && cleaned.now} to="/pro/operations">
          {cleaned && <TrendNote trend={cleaned} goodWhen="up" than="the week before" />}
        </Kpi>
        <Kpi label="Street cleanliness" value={stats.data && Math.round(stats.data.avgCleanliness)} unit="/100" to="/pro/streets">
          {stats.data && `${cleanlinessBand(stats.data.avgCleanliness).label}, on average`}
        </Kpi>
      </section>

      <section className="overview-grid">
        <Panel as="div" className="overview-wide" eyebrow="Last 14 days" title="Reports per day">
          <AsyncContent state={stats} isEmpty={(s) => totalReports(s.days) === 0} empty={noRecentReports} loading={chartLoading}>
            {(s) => <DailyReportsChart days={s.days} />}
          </AsyncContent>
        </Panel>

        <Panel as="div" eyebrow="Most reported" title="Top hotspots" action={<SeeAll to="/pro/map" label="Map" />}>
          <AsyncContent
            state={stats}
            isEmpty={(s) => s.topHotspots.length === 0}
            empty={<EmptyState title="No active hotspots">New reports will appear here.</EmptyState>}
          >
            {(s) => (
              <ul className="list">
                {s.topHotspots.map((h) => (
                  <li key={h.id}>
                    <Link to={`/pro/map?hotspot=${h.id}`} className="list-row">
                      <HotspotRow hotspot={h} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </AsyncContent>
        </Panel>

        <Panel as="div" className="overview-wide" eyebrow="Last 14 days" title="How clean reported spots were">
          <AsyncContent state={stats} isEmpty={(s) => totalReports(s.days) === 0} empty={noRecentReports} loading={chartLoading}>
            {(s) => <DailyCleanlinessChart days={s.days} />}
          </AsyncContent>
        </Panel>

        <Panel as="div" eyebrow="Right now" title="Streets by cleanliness" action={<SeeAll to="/pro/streets" label="Streets" />}>
          <AsyncContent state={segments} empty={<EmptyState title="No streets scored yet" />} loading={<StreetBandsRingSkeleton />}>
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

        <Panel as="div" className="overview-last" eyebrow="Newest first" title="Latest work orders" action={<SeeAll to="/pro/operations" label="All" />}>
          <AsyncContent
            state={orders}
            empty={<EmptyState title="No work orders yet">A spot with three reports gets a crew.</EmptyState>}
          >
            {(list) => <LatestOrders orders={list.slice(0, ORDERS_SHOWN)} hotspots={hotspots.data ?? []} />}
          </AsyncContent>
        </Panel>
      </section>
    </div>
  );
}

function SeeAll({ to, label }: { to: string; label: string }) {
  return (
    <Link to={to} className="text-link">
      {label}
      <ArrowRight size={16} aria-hidden />
    </Link>
  );
}

function LatestOrders({ orders, hotspots }: { orders: WorkOrderDto[]; hotspots: HotspotDto[] }) {
  return (
    <ul className="list">
      {orders.map((order) => {
        const hotspot = hotspots.find((h) => h.id === order.hotspotId);
        return (
          <li key={order.id}>
            <div className="list-row">
              <span className="list-row-text">
                <strong>{hotspot ? hotspotName(hotspot) : order.planonRef}</strong>
                <span className="muted">{order.crew ?? "No crew yet"} · {timeAgo(order.createdAt)}</span>
              </span>
              <PriorityBadge priority={order.priority} />
              <StatusBadge status={order.status} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
