import { CircleCheck } from "lucide-react";
import { useSearchParams } from "react-router";
import { api } from "../api/client";
import { AsyncContent } from "../components/AsyncContent";
import { PunchCard } from "../components/charts/PunchCard";
import { ForecastLegend } from "../components/Map/ForecastLegend";
import { ForecastPanel } from "../components/Map/ForecastPanel";
import { HotspotDetails } from "../components/Map/HotspotDetails";
import { HotspotLegend } from "../components/Map/HotspotLegend";
import { HotspotList } from "../components/Map/HotspotList";
import { HotspotMarker } from "../components/Map/HotspotMarker";
import { MapBase } from "../components/Map/MapBase";
import { MapFocus } from "../components/Map/MapFocus";
import { PredictiveHeatmapLayer } from "../components/Map/PredictiveHeatmapLayer";
import { SegmentedControl, type Segment } from "../components/SegmentedControl";
import { EmptyState } from "../components/States";
import { useApi } from "../hooks/useApi";
import { useForecast } from "../hooks/useForecast";
import { totalReports } from "../lib/days";
import { dirtiestFirst } from "../lib/hotspots";
import { useTheme } from "../lib/theme";
import "./MapPage.css";

type Layer = "live" | "forecast";

const LAYERS: Segment<Layer>[] = [
  { value: "live", label: "Live hotspots" },
  { value: "forecast", label: "Forecast" },
];

const ABOUT: Record<Layer, string> = {
  live: "Reported spots that no crew has cleaned up yet.",
  forecast: "Where litter is likely to build up. A synthetic model, not a measurement.",
};

/** The layer and the selected hotspot are in the URL, so other pages can link to a spot and Back returns to the list. */
export default function MapPage() {
  const [params, setParams] = useSearchParams();
  const layer: Layer = params.get("layer") === "forecast" ? "forecast" : "live";
  const selectedId = Number(params.get("hotspot")) || null;

  const theme = useTheme();
  const hotspots = useApi((signal) => api.activeHotspots(signal).then(dirtiestFirst), { pollMs: 5000 });
  const forecast = useForecast(layer === "forecast");

  const select = (id: number) => setParams({ hotspot: String(id) });
  const showAll = () => setParams({});
  const selected = hotspots.data?.find((h) => h.id === selectedId);

  return (
    <div className="map-page">
      <div className="map-page-head">
        <h1 className="page-title">Map</h1>
        <p className="muted">{ABOUT[layer]}</p>
        <SegmentedControl
          label="Map layer"
          options={LAYERS}
          value={layer}
          onChange={(next) => setParams(next === "live" ? {} : { layer: next })}
        />
      </div>

      <div className="map-page-map">
        <MapBase legend={layer === "live" ? <HotspotLegend /> : <ForecastLegend />}>
          {layer === "forecast"
            ? !forecast.offline && <PredictiveHeatmapLayer points={forecast.points} theme={theme} />
            : hotspots.data?.map((h) => (
                <HotspotMarker key={h.id} hotspot={h} selected={h.id === selectedId} onSelect={() => select(h.id)} />
              ))}
          <MapFocus spot={layer === "live" ? selected : undefined} />
        </MapBase>
      </div>

      <div className="map-page-side">
        {layer === "forecast" ? (
          <ForecastPanel forecast={forecast} />
        ) : (
          <AsyncContent
            state={hotspots}
            isEmpty={(list) => list.length === 0 && selectedId === null}
            empty={<EmptyState icon={CircleCheck} title="No active hotspots">New reports will appear here.</EmptyState>}
          >
            {(list) =>
              selectedId === null ? (
                <>
                  <h2 className="side-title">{list.length} active, dirtiest first</h2>
                  <HotspotList hotspots={list} onSelect={select} />
                  <ReportTimes />
                </>
              ) : (
                <HotspotDetails hotspot={selected} onBack={showAll} />
              )
            }
          </AsyncContent>
        )}
      </div>
    </div>
  );
}

function ReportTimes() {
  const stats = useApi((signal) => api.stats(signal));
  return (
    <section className="report-times">
      <h2 className="side-title">When reports come in</h2>
      <p className="muted side-note">Last 14 days. Bigger bubbles mean more reports.</p>
      <AsyncContent
        state={stats}
        isEmpty={(s) => totalReports(s.days) === 0}
        empty={<EmptyState title="No reports in the last 14 days">New reports will show up here.</EmptyState>}
      >
        {(s) => <PunchCard counts={s.reportsByWeekdayHour} />}
      </AsyncContent>
    </section>
  );
}
