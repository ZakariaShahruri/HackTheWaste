import type { LatLng } from "leaflet";
import { useEffect, useRef } from "react";
import { useMap } from "react-leaflet";
import { prefersReducedMotion } from "../../lib/motion";

/** Close enough that neighbouring hotspots no longer overlap. */
const CLOSE_UP = 16;

/** Zooms in on a spot, and back out to where the visitor was once there's no spot any more. */
export function MapFocus({ spot }: { spot?: { lat: number; lng: number } }) {
  const map = useMap();
  const before = useRef<{ center: LatLng; zoom: number } | null>(null);
  const { lat, lng } = spot ?? {};

  useEffect(() => {
    const fly = { animate: !prefersReducedMotion(), duration: 0.8 };
    if (lat !== undefined && lng !== undefined) {
      before.current ??= { center: map.getCenter(), zoom: map.getZoom() };
      map.flyTo([lat, lng], Math.max(map.getZoom(), CLOSE_UP), fly);
    } else if (before.current) {
      map.flyTo(before.current.center, before.current.zoom, fly);
      before.current = null;
    }
  }, [map, lat, lng]);

  return null;
}
