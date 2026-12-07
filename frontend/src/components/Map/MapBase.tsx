import "leaflet/dist/leaflet.css";
import type { ReactNode } from "react";
import { MapContainer, ScaleControl, TileLayer, useMapEvents } from "react-leaflet";
import { useTheme } from "../../lib/theme";
import { basemap } from "./basemap";
import { LEUVEN_BOUNDS, LEUVEN_CENTER, LEUVEN_MAX_ZOOM, LEUVEN_MIN_ZOOM } from "./leuvenMap";
import "./map.css";

interface Props {
  children?: ReactNode;
  /** Drawn over the bottom-right corner of the map. */
  legend?: ReactNode;
}

/** The Leuven street map every Leuven Go map is drawn on, in the current theme. */
export function MapBase({ children, legend }: Props) {
  const tiles = basemap(useTheme(), import.meta.env.VITE_CARTO_KEY ?? "");
  return (
    <div className={tiles.muted ? "map-shell map-shell-muted" : "map-shell"}>
      <MapContainer
        center={LEUVEN_CENTER}
        zoom={14}
        minZoom={LEUVEN_MIN_ZOOM}
        maxZoom={LEUVEN_MAX_ZOOM}
        maxBounds={LEUVEN_BOUNDS}
        maxBoundsViscosity={0.9}
        scrollWheelZoom={false}
      >
        <TileLayer url={tiles.url} subdomains="abcd" attribution={tiles.attribution} maxZoom={LEUVEN_MAX_ZOOM} />
        <ScaleControl position="bottomleft" imperial={false} />
        <WheelZoomOnceClicked />
        {children}
      </MapContainer>
      {legend && <div className="legend">{legend}</div>}
    </div>
  );
}

/**
 * Scrolling the page over a map shouldn't zoom it. The wheel zooms only after
 * the map has been clicked, until the pointer leaves it.
 */
function WheelZoomOnceClicked() {
  const map = useMapEvents({
    click: () => map.scrollWheelZoom.enable(),
    mouseout: () => map.scrollWheelZoom.disable(),
  });
  return null;
}
