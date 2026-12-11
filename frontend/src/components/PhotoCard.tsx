import { ImageOff, MapPin } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { assetUrl } from "../api/http";
import type { FeedItemDto } from "../api/types";
import { spotLink } from "../lib/spot";
import { timeAgo } from "../lib/time";
import { ClanLogo } from "./ClanLogo";
import { ScoreChip } from "./ScoreChip";
import "./PhotoCard.css";

/** One report in the photo feed: the photo, where it is, the AI's verdict and who sent it. Opens its spot on the map. */
export function PhotoCard({ photo: p }: { photo: FeedItemDto }) {
  const [imgError, setImgError] = useState(false);
  const tags = p.tags?.split(",").map((t) => t.trim()).filter(Boolean) ?? [];

  return (
    <article className="feed-card">
      {p.photoUrl && !imgError ? (
        <img
          src={assetUrl(p.photoUrl)}
          alt={`Litter report at ${p.segmentName ?? "Leuven"}`}
          className="feed-photo"
          onError={() => setImgError(true)}
          loading="lazy"
        />
      ) : (
        <div className="feed-placeholder" aria-hidden><ImageOff size={40} strokeWidth={1.5} /></div>
      )}

      <div className="feed-meta">
        <div className="spread">
          <Place photo={p} />
          {p.cleanlinessScore != null ? (
            <ScoreChip score={p.cleanlinessScore} />
          ) : (
            <span className="feed-pending">AI pending</span>
          )}
        </div>

        {p.description && <p className="feed-description">{p.description}</p>}

        {tags.length > 0 && (
          <div className="feed-tags">
            {tags.map((t) => (
              <span key={t} className="feed-tag">#{t}</span>
            ))}
          </div>
        )}

        <div className="feed-by">
          {p.facultyShortCode && (
            <span className="feed-clan">
              <ClanLogo code={p.facultyShortCode} color={p.facultyColor} size={20} />
              {p.facultyShortCode}
            </span>
          )}
          <span className="feed-username">{p.username}</span>
          <time dateTime={p.reportedAt}>{timeAgo(p.reportedAt)}</time>
        </div>
      </div>
    </article>
  );
}

function Place({ photo: { lat, lng, segmentName } }: { photo: FeedItemDto }) {
  const name = (
    <>
      <MapPin size={16} aria-hidden />
      {segmentName ?? "In Leuven"}
    </>
  );
  if (lat == null || lng == null) return <span className="feed-place">{name}</span>;
  return (
    <Link to={spotLink(lat, lng)} className="feed-place">
      {name}
      <span className="visually-hidden">, show on the map</span>
    </Link>
  );
}
