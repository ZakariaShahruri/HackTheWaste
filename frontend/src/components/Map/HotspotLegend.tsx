import { CleanlinessKey, LegendDot, LegendRow, MapLegend } from "./MapLegend";
import { hotspotRadius } from "./markers";

export function HotspotLegend({ folded }: { folded?: boolean }) {
  return (
    <MapLegend
      title="Hotspots"
      folded={folded}
      note="Mean cleanliness of the merged reports, 0–100 (100 = clean). Bigger means dirtier."
    >
      <CleanlinessKey sizeOf={hotspotRadius} />
      <LegendRow symbol={<LegendDot size={14} shape="dispatched" />} label="Crew dispatched" />
    </MapLegend>
  );
}
