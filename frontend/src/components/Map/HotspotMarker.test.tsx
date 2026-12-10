import { fireEvent, render } from "@testing-library/react";
import { SVG } from "leaflet";
import { MapContainer } from "react-leaflet";
import { describe, expect, it } from "vitest";
import type { HotspotDto } from "../../api/types";
import { HotspotMarker } from "./HotspotMarker";

const hotspot: HotspotDto = {
  id: 1,
  lat: 50.88,
  lng: 4.7,
  cleanliness: 20,
  reportCount: 7,
  status: "OPEN",
  label: "Oude Markt",
  createdAt: "2026-12-01T06:00:00Z",
  lastUpdatedAt: "2026-12-01T06:00:00Z",
};

// Leaflet would pick its canvas renderer here, because jsdom lacks an SVG method it looks for.
// Not wrapped in StrictMode: its double mount hides classes that production never gets.
function renderMarker() {
  const { container } = render(
    <MapContainer center={[50.88, 4.7]} zoom={14} renderer={new SVG()}>
      <HotspotMarker hotspot={hotspot} />
    </MapContainer>,
  );
  return container.querySelector("path.leaflet-interactive")!;
}

describe("HotspotMarker", () => {
  it("is coloured by its cleanliness band from the first mount", () => {
    expect(renderMarker()).toHaveClass("map-marker", "band-critical");
  });

  it("is marked as selected while its popup is open", () => {
    const marker = renderMarker();

    fireEvent.click(marker);

    expect(marker).toHaveClass("is-selected");
    expect(document.querySelector(".map-popup-title")).toHaveTextContent("Oude Markt");
  });
});
