import { FORECAST_FLOOR, FORECAST_PEAK, forecastGradient } from "../../lib/heatmap";
import { percent } from "../../lib/percent";
import { useTheme } from "../../lib/theme";
import { MapLegend } from "./MapLegend";

export function ForecastLegend() {
  return (
    <MapLegend
      title="Forecast · synthetic model"
      note={`Predicted litter likelihood for the chosen day and hour. The model learned from synthetic data, so this is an illustration, not a measurement. Below ${percent(FORECAST_FLOOR)} is left clear.`}
    >
      <div className="legend-scale" style={{ background: forecastGradient(useTheme()) }} />
      <div className="legend-ticks">
        <span>{percent(FORECAST_FLOOR)}</span>
        <span>{percent((FORECAST_FLOOR + FORECAST_PEAK) / 2)}</span>
        <span>{percent(FORECAST_PEAK)}+</span>
      </div>
    </MapLegend>
  );
}
