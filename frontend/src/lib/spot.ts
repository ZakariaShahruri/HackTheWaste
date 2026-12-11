import { isInLeuven } from "../components/Map/leuvenMap";

/** A place on the student map, as [lat, lng]. */
export type Spot = [lat: number, lng: number];

/** To about 10 m, like the public feed, so a shared link doesn't tell exactly where someone stood. */
const round = (degrees: number) => Number(degrees.toFixed(4));

/** The student map, zoomed in on a spot. */
export function spotLink(lat: number, lng: number): string {
  return `/student?spot=${round(lat)},${round(lng)}`;
}

/** The spot a `spotLink` points at, if the address has one in Leuven. */
export function readSpot(params: URLSearchParams): Spot | null {
  const [lat, lng, ...rest] = (params.get("spot") ?? "").split(",").map((part) => (part.trim() ? Number(part) : NaN));
  return rest.length === 0 && isInLeuven(lat, lng) ? [lat, lng] : null;
}
