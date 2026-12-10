import { useState } from "react";
import { api } from "../../api/client";
import { useApi } from "../../hooks/useApi";
import { useDebounced } from "../../hooks/useDebounced";
import { FORECAST_FLOOR, FORECAST_PEAK, forecastGradient } from "../../lib/heatmap";
import { useTheme } from "../../lib/theme";
import { AsyncContent } from "../AsyncContent";
import { ClockRose } from "../charts/ClockRose";
import { SegmentedControl } from "../SegmentedControl";
import { EmptyState, Skeleton } from "../States";
import { MapBase } from "./MapBase";
import { MapLegend } from "./MapLegend";
import { PredictiveHeatmapLayer } from "./PredictiveHeatmapLayer";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((label, value) => ({ value, label }));
// ~110 m cells over the forecast area; the backend allows up to 60.
const GRID_STEPS = 50;
// Dragging the hour slider shouldn't fire a forecast for every hour it passes.
const SCRUB_DEBOUNCE_MS = 250;

const percent = (likelihood: number) => `${Math.round(likelihood * 100)}%`;

export function PredictiveMap() {
  const theme = useTheme();
  const now = new Date();
  const [day, setDay] = useState((now.getDay() + 6) % 7);
  const [hour, setHour] = useState(now.getHours());
  const selected = `${day}:${hour}`;
  const query = useDebounced(selected, SCRUB_DEBOUNCE_MS);

  const prediction = useApi(
    (signal) => {
      const [qDay, qHour] = query.split(":").map(Number);
      return api.predictGrid(qDay, qHour, GRID_STEPS, signal);
    },
    { key: query },
  );
  const profile = useApi((signal) => api.predictProfile(day, GRID_STEPS, signal), { key: day });
  const points = prediction.data?.points ?? [];
  const offline = prediction.error !== null || prediction.data?.available === false;
  const pending = prediction.loading || query !== selected;
  const peak = points.length ? Math.max(...points.map((p) => p.likelihood)) : 0;

  const near = profile.loading ? undefined : profile.data?.hours[hour]?.near;

  return (
    <div>
      <div className="predictive-controls">
        <SegmentedControl label="Day of the week" options={DAYS} value={day} onChange={setDay} className="predictive-days" />

        <div className="predictive-hour-row">
          <label htmlFor="forecast-hour" className="predictive-hour-label">
            {String(hour).padStart(2, "0")}:00
          </label>
          <input
            id="forecast-hour"
            type="range"
            min={0}
            max={23}
            step={1}
            value={hour}
            onChange={(e) => setHour(Number(e.target.value))}
            className="predictive-slider"
            aria-label="Hour of the day"
          />
          <span className="predictive-status" aria-live="polite">
            {offline ? (
              <span className="predictive-offline">Forecast unavailable right now</span>
            ) : pending ? (
              <span className="predictive-loading">Predicting…</span>
            ) : (
              <span>
                Peak likelihood: <strong>{percent(peak)}</strong>
                {near && ` near ${near}`}
              </span>
            )}
          </span>
        </div>
      </div>

      <div className="predictive-body">
        <MapBase
          legend={
            <MapLegend
              title="Forecast · synthetic model"
              note={`Predicted litter likelihood for the chosen day and hour. The model learned from synthetic data, so this is an illustration, not a measurement. Below ${percent(FORECAST_FLOOR)} is left clear.`}
            >
              <div className="legend-scale" style={{ background: forecastGradient(theme) }} />
              <div className="legend-ticks">
                <span>{percent(FORECAST_FLOOR)}</span>
                <span>{percent((FORECAST_FLOOR + FORECAST_PEAK) / 2)}</span>
                <span>{percent(FORECAST_PEAK)}+</span>
              </div>
            </MapLegend>
          }
        >
          {!offline && <PredictiveHeatmapLayer points={points} theme={theme} />}
        </MapBase>

        <div className="predictive-day">
          <h3>{DAYS[day].label}, hour by hour</h3>
          <p className="muted">Each petal is the likeliest spot in the city at that hour. Pick one to see it on the map.</p>
          <AsyncContent
            state={profile}
            isEmpty={(p) => !p.available}
            empty={<EmptyState title="Forecast unavailable right now" />}
            loading={<Skeleton count={1} className="predictive-day-skeleton" />}
          >
            {/* Keyed by date, so the petals unfold again for another day. */}
            {(p) => <ClockRose key={p.date} hours={p.hours} selected={hour} onSelect={setHour} />}
          </AsyncContent>
        </div>
      </div>
    </div>
  );
}
