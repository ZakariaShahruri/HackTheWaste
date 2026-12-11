import { useState } from "react";
import type { HotspotDto } from "../../api/types";
import { Button } from "../Button";
import { HotspotRow } from "./HotspotRow";

const SHOWN_FIRST = 8;

/** The map's hotspots as a list, which also makes them reachable by keyboard. */
export function HotspotList({ hotspots, onSelect }: { hotspots: HotspotDto[]; onSelect: (id: number) => void }) {
  const [all, setAll] = useState(false);
  return (
    <>
      <ul className="list">
        {(all ? hotspots : hotspots.slice(0, SHOWN_FIRST)).map((h) => (
          <li key={h.id}>
            <button type="button" className="list-row" onClick={() => onSelect(h.id)}>
              <HotspotRow hotspot={h} />
            </button>
          </li>
        ))}
      </ul>
      {!all && hotspots.length > SHOWN_FIRST && (
        <Button variant="tertiary" size="sm" onClick={() => setAll(true)}>
          Show all {hotspots.length}
        </Button>
      )}
    </>
  );
}
