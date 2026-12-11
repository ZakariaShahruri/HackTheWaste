import type { Forecast } from "../../hooks/useForecast";
import { percent } from "../../lib/percent";
import { AsyncContent } from "../AsyncContent";
import { ClockRose } from "../charts/ClockRose";
import { SegmentedControl } from "../SegmentedControl";
import { EmptyState, Skeleton } from "../States";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((label, value) => ({ value, label }));

/** Picks the forecast's day and hour, with a clock of the whole day to pick from. */
export function ForecastPanel({ forecast }: { forecast: Forecast }) {
  const { day, setDay, hour, setHour, profile } = forecast;
  return (
    <div className="forecast">
      <SegmentedControl label="Day of the week" options={DAYS} value={day} onChange={setDay} className="forecast-days" />

      <div className="forecast-hour">
        <label htmlFor="forecast-hour" className="num">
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
          aria-label="Hour of the day"
        />
      </div>
      <p className="forecast-status" aria-live="polite">
        <ForecastStatus forecast={forecast} />
      </p>

      <h2 className="side-title">{DAYS[day].label}, hour by hour</h2>
      <p className="muted side-note">Each petal is the likeliest spot in the city at that hour. Pick one to see it on the map.</p>
      <AsyncContent
        state={profile}
        isEmpty={(p) => !p.available}
        empty={<EmptyState title="Forecast unavailable right now" />}
        loading={<Skeleton count={1} className="forecast-skeleton" />}
      >
        {/* Keyed by date, so the petals unfold again for another day. */}
        {(p) => <ClockRose key={p.date} hours={p.hours} selected={hour} onSelect={setHour} />}
      </AsyncContent>
    </div>
  );
}

function ForecastStatus({ forecast: { offline, pending, points, profile, hour } }: { forecast: Forecast }) {
  if (offline) return <span className="forecast-offline">Forecast unavailable right now</span>;
  if (pending) return <span className="muted">Predicting…</span>;
  const peak = points.reduce((max, p) => Math.max(max, p.likelihood), 0);
  const near = profile.loading ? undefined : profile.data?.hours[hour]?.near;
  return (
    <>
      Peak likelihood: <strong>{percent(peak)}</strong>
      {near && ` near ${near}`}
    </>
  );
}
