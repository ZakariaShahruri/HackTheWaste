import type { HotspotDto } from "../../api/types";
import { HotspotLegend } from "./HotspotLegend";
import { HotspotMarker } from "./HotspotMarker";
import { MapBase } from "./MapBase";

/** A small map of some hotspots, with their details in popups. */
export function HotspotMap({ hotspots }: { hotspots: HotspotDto[] }) {
  return (
    <MapBase legend={<HotspotLegend folded />}>
      {hotspots.map((h) => (
        <HotspotMarker key={h.id} hotspot={h} />
      ))}
    </MapBase>
  );
}
