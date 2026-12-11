import type { LatLngTuple, Map, ZoomPanOptions } from "leaflet";
import { prefersReducedMotion } from "../../lib/motion";

/** Close enough that neighbouring hotspots no longer overlap. */
const CLOSE_UP = 16;

export const flight = (): ZoomPanOptions => ({ animate: !prefersReducedMotion(), duration: 0.8 });

export function flyClose(map: Map, spot: LatLngTuple) {
  map.flyTo(spot, Math.max(map.getZoom(), CLOSE_UP), flight());
}
