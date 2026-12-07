import type { Theme } from "../../lib/theme";

export interface Basemap {
  url: string;
  attribution: string;
  /** True for the fallback, whose bright tiles the CSS mutes (and inverts in dark mode). */
  muted: boolean;
}

const OSM_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

// Positron and Dark Matter: quiet streets, so the overlays are the strongest colour on the map.
const CARTO_STYLE: Record<Theme, string> = { light: "light_all", dark: "dark_all" };

/**
 * CARTO's basemap for the theme when there is a key (free for non-commercial
 * use; it sits in every tile URL, so it is meant to be public and locked to the
 * site's domain in CARTO's dashboard). Without one, OpenStreetMap's own tiles.
 */
export function basemap(theme: Theme, cartoKey: string): Basemap {
  if (!cartoKey) {
    return { url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png", attribution: OSM_ATTRIBUTION, muted: true };
  }
  return {
    url: `https://{s}.basemaps.cartocdn.com/${CARTO_STYLE[theme]}/{z}/{x}/{y}{r}.png?key=${encodeURIComponent(cartoKey)}`,
    attribution: `${OSM_ATTRIBUTION} &copy; <a href="https://carto.com/attributions">CARTO</a>`,
    muted: false,
  };
}
