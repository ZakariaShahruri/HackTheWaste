import type { HotspotDto } from "../../api/types";
import { HotspotMarker } from "./HotspotMarker";
import { MapBase } from "./MapBase";
import { CleanlinessKey, LegendDot, LegendRow, MapLegend } from "./MapLegend";
import { hotspotRadius } from "./markers";

export function HotspotMap({ hotspots }: { hotspots: HotspotDto[] }) {
  return (
    <MapBase
      legend={
        <MapLegend
          title="Hotspots"
          note="Mean cleanliness of the merged reports, 0–100 (100 = clean). Bigger means dirtier."
        >
          <CleanlinessKey sizeOf={hotspotRadius} />
          <LegendRow symbol={<LegendDot size={14} shape="dispatched" />} label="Crew dispatched" />
        </MapLegend>
      }
    >
      {hotspots.map((h) => (
        <HotspotMarker key={h.id} hotspot={h} />
      ))}
    </MapBase>
  );
}
