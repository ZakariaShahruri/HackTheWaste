import type { LatLng } from "leaflet";
import { useEffect, useRef } from "react";
import { useMap } from "react-leaflet";
import { flight, flyClose } from "./flight";

/** Zooms in on a spot, and back out to where the visitor was once there's no spot any more. */
export function MapFocus({ spot }: { spot?: { lat: number; lng: number } }) {
  const map = useMap();
  const before = useRef<{ center: LatLng; zoom: number } | null>(null);
  const { lat, lng } = spot ?? {};

  useEffect(() => {
    if (lat !== undefined && lng !== undefined) {
      before.current ??= { center: map.getCenter(), zoom: map.getZoom() };
      flyClose(map, [lat, lng]);
    } else if (before.current) {
      map.flyTo(before.current.center, before.current.zoom, flight());
      before.current = null;
    }
  }, [map, lat, lng]);

  return null;
}
