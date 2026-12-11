import { Gift, MapPin } from "lucide-react";
import { useEffect, useRef } from "react";
import { Link } from "react-router";
import { assetUrl } from "../../api/http";
import type { DemoReportResult } from "../../api/types";
import { spotLink, type Spot } from "../../lib/spot";
import { ScoreGauge } from "../charts/ScoreGauge";
import { Button } from "../Button";
import "./VerdictCard.css";

interface Props {
  result: DemoReportResult;
  spot: Spot;
  /** The name of the clan the report counts for. */
  clan?: string;
  /** Personal points the report earned, when the reporter is logged in. */
  earnedPoints?: number;
  onAnother: () => void;
}

/** What the AI made of a photo sent from the browser. */
export function VerdictCard({ result, spot, clan, earnedPoints = 0, onAnother }: Props) {
  // It replaces the form, so it takes the focus and starts at its top.
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: "nearest" });
  }, []);

  return (
    <section className="verdict">
      <img className="verdict-photo" src={assetUrl(result.photoUrl)} alt="The photo you sent" />
      <div>
        <h2 className="verdict-title" ref={heading} tabIndex={-1}>Report filed</h2>
        {result.aiAvailable ? (
          <>
            <ScoreGauge score={result.score} />
            {result.description && <p className="verdict-description">{result.description}</p>}
          </>
        ) : (
          <>
            <p className="verdict-unscored">Not scored yet</p>
            <p className="muted verdict-description">
              The AI inspector couldn't be reached, but your report still
              counts towards the hotspot.
            </p>
          </>
        )}
        {result.tags.length > 0 && (
          <div className="feed-tags">
            {result.tags.map((t) => (
              <span key={t} className="feed-tag">#{t}</span>
            ))}
          </div>
        )}

        {earnedPoints > 0 ? (
          <div className="verdict-points">
            <p>
              <strong>+{earnedPoints} pts for you</strong>
              {clan && <> and as many for {clan}</>}
            </p>
            <Link to="/market" className="btn btn-reward">
              <Gift size={18} aria-hidden />
              Spend points
            </Link>
          </div>
        ) : (
          clan && <p className="verdict-clan">It scored points for {clan}.</p>
        )}

        <div className="verdict-actions">
          <Link to={spotLink(...spot)} className="btn btn-primary">
            <MapPin size={18} aria-hidden />
            See it on the map
          </Link>
          <Link to="/feed" className="btn btn-secondary">Open the feed</Link>
          <Button variant="tertiary" onClick={onAnother}>Report another</Button>
        </div>
      </div>
    </section>
  );
}
