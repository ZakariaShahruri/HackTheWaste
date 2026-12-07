import { filled } from "../lib/colors";
import { scoreColor } from "../lib/scores";
import { Badge } from "./Badge";

export function ScoreChip({ score }: { score: number | null }) {
  if (score === null) {
    return (
      <Badge className="badge-score" style={filled(scoreColor(null))} title="Not scored yet">
        —
      </Badge>
    );
  }
  return (
    <Badge className="badge-score" style={filled(scoreColor(score))}>
      {score.toFixed(0)}
    </Badge>
  );
}
