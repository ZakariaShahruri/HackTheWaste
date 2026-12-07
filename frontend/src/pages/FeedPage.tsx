import { Camera } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "../api/client";
import { errorMessage } from "../api/http";
import { useApi } from "../hooks/useApi";
import { ClanPills } from "../components/ClanPills";
import { PhotoCard } from "../components/PhotoCard";
import { EmptyState, ErrorState, Skeleton } from "../components/States";
import type { FeedItemDto } from "../api/types";
import { Button } from "../components/Button";
import "./FeedPage.css";

const PAGE_SIZE = 12;

export default function FeedPage() {
  const faculties = useApi((signal) => api.faculties(signal));
  const [clan, setClan] = useState<string | undefined>(undefined);
  const [total, setTotal] = useState<number | null>(null);

  return (
    <div className="container feed-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Leuven Feed</h1>
          <div className="muted page-subtitle">
            {total === null ? "Litter reports" : `${total} litter reports`} captured across Leuven
          </div>
        </div>
      </div>

      <ClanPills
        label="Filter by clan"
        faculties={faculties.error ? [] : faculties.data}
        selected={clan}
        onSelect={setClan}
        noneLabel="All clans"
      />

      {/* Remounting per clan resets paging state without effects juggling it. */}
      <FeedResults key={clan ?? "all"} clan={clan} onTotal={setTotal} />
    </div>
  );
}

function FeedResults({ clan, onTotal }: { clan?: string; onTotal: (n: number) => void }) {
  const [pages, setPages] = useState(1);
  const [photos, setPhotos] = useState<FeedItemDto[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    api
      .feed(pages - 1, PAGE_SIZE, clan, controller.signal)
      .then((result) => {
        setPhotos((prev) => [...prev, ...result.content]);
        setHasMore(!result.last);
        onTotal(result.totalElements);
        setError(null);
      })
      .catch((e: unknown) => {
        if (!controller.signal.aborted) setError(errorMessage(e, "Could not load the feed"));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [pages, clan, onTotal, attempt]);

  function loadMore() {
    setLoading(true);
    setPages((n) => n + 1);
  }

  function retry() {
    setError(null);
    setLoading(true);
    setAttempt((n) => n + 1);
  }

  if (error && photos.length === 0) {
    return <div className="panel"><ErrorState message={error} onRetry={retry} /></div>;
  }

  if (photos.length === 0 && !loading) {
    return (
      <div className="panel">
        <EmptyState icon={Camera} title={clan ? `No reports for ${clan} yet` : "No reports yet"}>
          Send one on WhatsApp or from your browser to see it here.
        </EmptyState>
      </div>
    );
  }

  return (
    <>
      <div className="feed-grid">
        {photos.map((p) => (
          <PhotoCard key={p.id} photo={p} />
        ))}
        {loading && <Skeleton count={6} className="feed-card feed-skeleton" />}
      </div>

      {error ? (
        <ErrorState message={error} onRetry={retry} />
      ) : (
        hasMore && !loading && (
          <div className="feed-more">
            <Button variant="secondary" onClick={loadMore}>
              Load more
            </Button>
          </div>
        )
      )}
    </>
  );
}
