import { cleanlinessBand } from "../lib/scores";
import { Badge } from "./Badge";

/** A cleanliness score on its band's tint. The band's name is in the title and for screen readers. */
export function ScoreChip({ score }: { score: number | null }) {
  const band = cleanlinessBand(score);
  return (
    <Badge className={`badge-score badge-score-${band.key}`} title={band.label}>
      {score === null ? (
        <>
          <span aria-hidden>—</span>
          <span className="visually-hidden">{band.label}</span>
        </>
      ) : (
        <>
          {Math.round(score)}
          <span className="visually-hidden">, {band.label}</span>
        </>
      )}
    </Badge>
  );
}
