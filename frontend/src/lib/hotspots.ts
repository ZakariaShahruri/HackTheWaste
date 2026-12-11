import type { HotspotDto } from "../api/types";

export const hotspotName = (hotspot: HotspotDto) => hotspot.label ?? hotspot.segmentName ?? "Hotspot";

/** Dirtiest first. On a map this also draws the big circles under the small ones, so all stay clickable. */
export const dirtiestFirst = (hotspots: HotspotDto[]) => [...hotspots].sort((a, b) => a.cleanliness - b.cleanliness);
