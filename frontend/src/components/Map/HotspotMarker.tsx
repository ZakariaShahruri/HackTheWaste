import type { CircleMarker as LeafletCircleMarker } from "leaflet";
import { useEffect, useRef } from "react";
import { CircleMarker } from "react-leaflet";
import type { HotspotDto } from "../../api/types";
import { hotspotName } from "../../lib/hotspots";
import { cleanlinessBand } from "../../lib/scores";
import { ScoreChip } from "../ScoreChip";
import { StatusBadge } from "../StatusBadge";
import { MapPopup, PopupRow } from "./MapPopup";
import { SELECTED, SELECT_ON_POPUP, bandMarkerClass, hotspotRadius } from "./markers";

interface Props {
  hotspot: HotspotDto;
  /** For pages that show the details next to the map. Without it, a click opens them in a popup. */
  onSelect?: () => void;
  selected?: boolean;
}

/** A hotspot sized and coloured by its mean cleanliness; a dashed outline once a crew is on its way. */
export function HotspotMarker({ hotspot, onSelect, selected = false }: Props) {
  const ref = useRef<LeafletCircleMarker>(null);
  const band = cleanlinessBand(hotspot.cleanliness);

  useEffect(() => {
    if (!onSelect) return;
    ref.current?.getElement()?.classList.toggle(SELECTED, selected);
    if (selected) ref.current?.bringToFront();
    // A new band recreates the marker, which drops the class.
  }, [onSelect, selected, band.key]);

  return (
    <CircleMarker
      key={band.key}
      ref={ref}
      center={[hotspot.lat, hotspot.lng]}
      radius={hotspotRadius(band)}
      className={bandMarkerClass(band)}
      pathOptions={{
        weight: 1.5,
        fillOpacity: 0.55,
        dashArray: hotspot.status === "DISPATCHED" ? "5 4" : undefined,
      }}
      eventHandlers={onSelect ? { click: onSelect } : SELECT_ON_POPUP}
    >
      {!onSelect && (
        <MapPopup title={hotspotName(hotspot)}>
          <PopupRow label="Cleanliness">
            <ScoreChip score={hotspot.cleanliness} />
            <span aria-hidden>{band.label}</span>
          </PopupRow>
          <PopupRow label="Reports">{hotspot.reportCount} merged</PopupRow>
          <PopupRow label="Status">
            <StatusBadge status={hotspot.status} />
          </PopupRow>
        </MapPopup>
      )}
    </CircleMarker>
  );
}
