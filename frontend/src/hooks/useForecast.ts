import { useState } from "react";
import { api } from "../api/client";
import { useApi } from "./useApi";
import { useDebounced } from "./useDebounced";

// ~110 m cells over the forecast area; the backend allows up to 60.
const GRID_STEPS = 50;
// Dragging the hour slider shouldn't fire a forecast for every hour it passes.
const SCRUB_DEBOUNCE_MS = 250;

/** The litter forecast for a chosen day and hour, starting at now. Nothing is fetched until it's `enabled`. */
export function useForecast(enabled: boolean) {
  const [now] = useState(() => new Date());
  /** 0 = Monday. */
  const [day, setDay] = useState((now.getDay() + 6) % 7);
  const [hour, setHour] = useState(now.getHours());
  const selected = `${day}:${hour}`;
  const query = useDebounced(selected, SCRUB_DEBOUNCE_MS);

  const grid = useApi(
    (signal) => {
      const [queryDay, queryHour] = query.split(":").map(Number);
      return api.predictGrid(queryDay, queryHour, GRID_STEPS, signal);
    },
    { key: query, enabled },
  );
  /** The day's likeliest spot for each hour. */
  const profile = useApi((signal) => api.predictProfile(day, GRID_STEPS, signal), { key: day, enabled });

  return {
    day,
    setDay,
    hour,
    setHour,
    profile,
    points: grid.data?.points ?? [],
    offline: grid.error !== null || grid.data?.available === false,
    pending: grid.loading || query !== selected,
  };
}

export type Forecast = ReturnType<typeof useForecast>;
