import type { HotspotDto } from "../../api/types";
import { HotspotLegend } from "./HotspotLegend";
import { HotspotMarker } from "./HotspotMarker";
import { MapBase } from "./MapBase";

export function HotspotMap({ hotspots }: { hotspots: HotspotDto[] }) {
  return (
    <MapBase legend={<HotspotLegend />}>
      {hotspots.map((h) => (
        <HotspotMarker key={h.id} hotspot={h} />
      ))}
    </MapBase>
  );
}
