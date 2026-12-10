import { useMemo } from "react";
import { CircleMarker, Polygon, Tooltip } from "react-leaflet";
import type { LatLngTuple } from "leaflet";
import type { FacultyDto, HotspotDto, StreetSegmentDto } from "../../api/types";
import { UNSCORED, cleanlinessBand } from "../../lib/scores";
import { ClanLogo } from "../ClanLogo";
import { ScoreChip } from "../ScoreChip";
import { HotspotMarker } from "./HotspotMarker";
import { MapBase } from "./MapBase";
import { CleanlinessKey, LegendDot, LegendRow, MapLegend } from "./MapLegend";
import { MapPopup, PopupRow } from "./MapPopup";
import { SELECT_ON_POPUP, bandMarkerClass } from "./markers";

interface Props {
  faculties: FacultyDto[];
  segments: StreetSegmentDto[];
  hotspots: HotspotDto[];
  selectedFaculty?: string;
}

/** The outer ring of a GeoJSON polygon, flipped to Leaflet's [lat, lng]. */
function polygonToLatLng(geo: string): LatLngTuple[] | null {
  try {
    const ring = (JSON.parse(geo) as { coordinates?: number[][][] }).coordinates?.[0];
    return ring && ring.length >= 3 ? ring.map(([lng, lat]) => [lat, lng]) : null;
  } catch {
    return null;
  }
}

export function StudentMap({ faculties, segments, hotspots, selectedFaculty }: Props) {
  const territories = useMemo(
    () =>
      faculties.flatMap((faculty) => {
        const coords = faculty.territoryGeoJson ? polygonToLatLng(faculty.territoryGeoJson) : null;
        return coords ? [{ faculty, coords }] : [];
      }),
    [faculties],
  );

  return (
    <MapBase
      legend={
        <MapLegend
          title="Street cleanliness"
          folded
          note="The AI's score for nearby reports, newest counting most: 0–100, 100 = clean. Hotspots are drawn bigger the dirtier they are."
        >
          <CleanlinessKey />
          <LegendRow symbol={<LegendDot band={UNSCORED} />} label={UNSCORED.label} />
          <LegendRow symbol={<LegendDot size={16} shape="hotspot" />} label="Hotspot" />
        </MapLegend>
      }
    >
      {territories.map(({ faculty, coords }) => {
        const dimmed = selectedFaculty && selectedFaculty !== faculty.shortCode;
        return (
          <Polygon
            key={faculty.id}
            positions={coords}
            pathOptions={{
              color: faculty.color,
              fillColor: faculty.color,
              fillOpacity: dimmed ? 0.06 : 0.18,
              weight: dimmed ? 1 : 2,
            }}
          >
            <Tooltip sticky>
              <strong className="map-tooltip-clan">
                <ClanLogo code={faculty.shortCode} color={faculty.color} size={20} />
                {faculty.name}
              </strong>
              <br />
              {faculty.points} pts · {faculty.members} students
            </Tooltip>
          </Polygon>
        );
      })}

      {hotspots
        .filter((h) => h.status !== "RESOLVED")
        .map((h) => (
          <HotspotMarker key={`h${h.id}`} hotspot={h} />
        ))}

      {/* After the hotspots, so a street's dot stays clickable on top of them. */}
      {segments.map((s) => (
        <StreetMarker key={s.id} street={s} />
      ))}
    </MapBase>
  );
}

function StreetMarker({ street }: { street: StreetSegmentDto }) {
  const band = cleanlinessBand(street.aiCleanlinessScore);
  return (
    <CircleMarker
      key={band.key}
      center={[street.lat, street.lng]}
      radius={7}
      className={bandMarkerClass(band)}
      pathOptions={{ weight: 2, fillOpacity: 1 }}
      eventHandlers={SELECT_ON_POPUP}
    >
      <MapPopup title={street.name}>
        <PopupRow label="Cleanliness">
          <ScoreChip score={street.aiCleanlinessScore} />
          <span aria-hidden>{band.label}</span>
        </PopupRow>
        <PopupRow label="Held by">
          {street.facultyShortCode && street.facultyColor ? (
            <span className="map-popup-clan">
              <ClanLogo code={street.facultyShortCode} color={street.facultyColor} size={18} />
              {street.facultyName}
            </span>
          ) : (
            "No clan yet"
          )}
        </PopupRow>
        <PopupRow label="Recent reports">{street.recentReportCount}</PopupRow>
      </MapPopup>
    </CircleMarker>
  );
}
