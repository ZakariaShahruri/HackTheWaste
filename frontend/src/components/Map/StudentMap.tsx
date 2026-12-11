import { useEffect, useMemo, useRef } from "react";
import { CircleMarker, Pane, Polygon, Tooltip, useMap } from "react-leaflet";
import type { CircleMarker as LeafletCircleMarker, LatLngTuple } from "leaflet";
import type { FacultyDto, HotspotDto, StreetSegmentDto } from "../../api/types";
import { UNSCORED, cleanlinessBand } from "../../lib/scores";
import type { Spot } from "../../lib/spot";
import { ClanLogo } from "../ClanLogo";
import { ScoreChip } from "../ScoreChip";
import { flyClose } from "./flight";
import { HotspotMarker } from "./HotspotMarker";
import { MapBase } from "./MapBase";
import { CleanlinessKey, LegendDot, LegendRow, MapLegend } from "./MapLegend";
import { MapPopup, PopupRow } from "./MapPopup";
import { SELECT_ON_POPUP, bandMarkerClass } from "./markers";

/** A street picked outside the map. A new object each time, so picking the same street again flies back to it. */
export interface StreetPick {
  id: number;
}

interface Props {
  faculties: FacultyDto[];
  segments: StreetSegmentDto[];
  hotspots: HotspotDto[];
  selectedFaculty?: string;
  pickedStreet?: StreetPick;
  /** A report someone followed a link to. */
  reportedAt?: Spot | null;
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

/** Clan territories, with every street's score and the hotspots on top. */
export function StudentMap({ faculties, segments, hotspots, selectedFaculty, pickedStreet, reportedAt }: Props) {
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
        <StreetMarker key={s.id} street={s} picked={pickedStreet?.id === s.id ? pickedStreet : undefined} />
      ))}

      {reportedAt && <ReportMarker spot={reportedAt} />}
    </MapBase>
  );
}

/** Rings a linked report, above the markers but without covering them; the map opens zoomed in on it. */
function ReportMarker({ spot: [lat, lng] }: { spot: Spot }) {
  const map = useMap();
  useEffect(() => flyClose(map, [lat, lng]), [map, lat, lng]);
  return (
    <Pane name="report-ring" className="map-ring-pane">
      <CircleMarker center={[lat, lng]} radius={26} interactive={false} className="map-ring" pathOptions={{ weight: 4, fill: false }} />
    </Pane>
  );
}

function StreetMarker({ street, picked }: { street: StreetSegmentDto; picked?: StreetPick }) {
  const map = useMap();
  const ref = useRef<LeafletCircleMarker>(null);
  const { lat, lng } = street;
  const band = cleanlinessBand(street.aiCleanlinessScore);

  useEffect(() => {
    if (!picked) return;
    ref.current?.openPopup();
    flyClose(map, [lat, lng]);
  }, [map, picked, lat, lng]);

  return (
    <CircleMarker
      key={band.key}
      ref={ref}
      center={[lat, lng]}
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
