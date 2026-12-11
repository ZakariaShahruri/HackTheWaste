import type { LeafletEventHandlerFnMap, Path } from "leaflet";
import type { CleanlinessBand } from "../../lib/scores";

/**
 * The classes that colour a marker by its cleanliness band from the --score-*
 * tokens. Leaflet only sets a marker's class when it is created, so pass it as
 * the `className` prop (pathOptions are applied later, too late for a class), and
 * key a marker whose band can change by the band, to recreate it.
 */
export function bandMarkerClass(band: CleanlinessBand): string {
  return `map-marker band-${band.key}`;
}

/** Dirtier hotspots are drawn bigger as well as redder, so severity doesn't rely on colour alone. */
const HOTSPOT_RADIUS: Record<CleanlinessBand["key"], number> = { critical: 18, moderate: 14, mild: 11, clean: 8, unscored: 8 };

export function hotspotRadius(band: CleanlinessBand): number {
  return HOTSPOT_RADIUS[band.key];
}

export const SELECTED = "is-selected";

/** Rings a marker in the accent pink while its popup is open. */
export const SELECT_ON_POPUP: LeafletEventHandlerFnMap = {
  popupopen: (e) => (e.target as Path).getElement()?.classList.add(SELECTED),
  popupclose: (e) => (e.target as Path).getElement()?.classList.remove(SELECTED),
};
