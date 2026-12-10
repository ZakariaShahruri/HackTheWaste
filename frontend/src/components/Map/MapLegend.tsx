import { useState, type CSSProperties, type ReactNode } from "react";
import { CLEANLINESS_BANDS, bandColor, type CleanlinessBand } from "../../lib/scores";

// On a phone an open legend covers much of the map, so there it starts folded.
const SMALL_SCREEN = "(max-width: 760px)";

interface Props {
  title: string;
  /** What the scale means, under the key. */
  note?: string;
  /** Start folded on every screen, for maps whose markers fill the corner under the legend. */
  folded?: boolean;
  children: ReactNode;
}

/** A map's key, in the top-right corner. Its title folds and unfolds it. */
export function MapLegend({ title, note, folded = false, children }: Props) {
  const [startOpen] = useState(() => !folded && !matchMedia(SMALL_SCREEN).matches);
  return (
    <details className="legend" open={startOpen}>
      <summary className="legend-title">{title}</summary>
      <div className="legend-body">
        {children}
        {note && <p className="legend-note">{note}</p>}
      </div>
    </details>
  );
}

interface RowProps {
  symbol: ReactNode;
  label: string;
  /** The range or unit, set apart from the label. */
  detail?: string;
}

export function LegendRow({ symbol, label, detail }: RowProps) {
  return (
    <div className="legend-row">
      <span className="legend-symbol" aria-hidden>
        {symbol}
      </span>
      <span>{label}</span>
      {detail && <span className="legend-detail">{detail}</span>}
    </div>
  );
}

interface DotProps {
  band?: CleanlinessBand;
  /** Pixels across. */
  size?: number;
  /** A street's solid dot, a hotspot's translucent circle, or the dashed ring of a dispatched hotspot. */
  shape?: "street" | "hotspot" | "dispatched";
}

/** A legend symbol drawn like the map's markers. */
export function LegendDot({ band, size = 12, shape = "street" }: DotProps) {
  const style = { "--dot": `${size}px`, "--dot-fill": band ? bandColor(band) : undefined } as CSSProperties;
  return <span className={`legend-dot legend-dot-${shape}`} style={style} />;
}

/** One row per cleanliness band, cleanest first, optionally sized like the markers. */
export function CleanlinessKey({ sizeOf }: { sizeOf?: (band: CleanlinessBand) => number }) {
  return CLEANLINESS_BANDS.map((band) => (
    <LegendRow key={band.key} symbol={<LegendDot band={band} size={sizeOf?.(band)} shape={sizeOf ? "hotspot" : "street"} />} label={band.label} detail={band.range} />
  ));
}
