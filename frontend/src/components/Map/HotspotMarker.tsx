import { CircleMarker } from "react-leaflet";
import type { HotspotDto } from "../../api/types";
import { cleanlinessBand } from "../../lib/scores";
import { ScoreChip } from "../ScoreChip";
import { StatusBadge } from "../StatusBadge";
import { MapPopup, PopupRow } from "./MapPopup";
import { SELECT_ON_POPUP, bandMarkerClass, hotspotRadius } from "./markers";

/** A hotspot sized and coloured by its mean cleanliness; a dashed outline once a crew is on its way. */
export function HotspotMarker({ hotspot }: { hotspot: HotspotDto }) {
  const band = cleanlinessBand(hotspot.cleanliness);
  return (
    <CircleMarker
      key={band.key}
      center={[hotspot.lat, hotspot.lng]}
      radius={hotspotRadius(band)}
      pathOptions={{
        className: bandMarkerClass(band),
        weight: 1.5,
        fillOpacity: 0.55,
        dashArray: hotspot.status === "DISPATCHED" ? "5 4" : undefined,
      }}
      eventHandlers={SELECT_ON_POPUP}
    >
      <MapPopup title={hotspot.label ?? hotspot.segmentName ?? "Hotspot"}>
        <PopupRow label="Cleanliness">
          <ScoreChip score={hotspot.cleanliness} />
          <span aria-hidden>{band.label}</span>
        </PopupRow>
        <PopupRow label="Reports">{hotspot.reportCount} merged</PopupRow>
        <PopupRow label="Status">
          <StatusBadge status={hotspot.status} />
        </PopupRow>
      </MapPopup>
    </CircleMarker>
  );
}
