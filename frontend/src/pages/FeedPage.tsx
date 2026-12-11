import { Camera } from "lucide-react";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { api } from "../api/client";
import { errorMessage } from "../api/http";
import { useApi } from "../hooks/useApi";
import { ClanPills } from "../components/ClanPills";
import { Columns } from "../components/Columns";
import { LitterTypesChart } from "../components/charts/LitterTypesChart";
import { Panel } from "../components/Panel";
import { PhotoCard } from "../components/PhotoCard";
import { EmptyState, ErrorState, Skeleton } from "../components/States";
import type { FeedItemDto } from "../api/types";
import { Button } from "../components/Button";
import "./FeedPage.css";

const PAGE_SIZE = 12;
const CARD_WIDTH = 260;
const PLACEHOLDERS = Array.from({ length: 6 }, (_, i) => (
  <Skeleton key={`placeholder-${i}`} count={1} className="feed-skeleton" />
));

export default function FeedPage() {
  const faculties = useApi((signal) => api.faculties(signal));
  const [params, setParams] = useSearchParams();
  const clan = params.get("clan") ?? undefined;
  const clanName = faculties.data?.find((f) => f.shortCode === clan)?.name ?? clan;
  const [total, setTotal] = useState<number | null>(null);

  return (
    <div className="container feed-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Feed</h1>
          <p className="muted page-subtitle" role="status">
            {total === null ? "Photo reports" : `${total} photo ${total === 1 ? "report" : "reports"}`}
            {clanName ? ` for ${clanName}` : " from all over Leuven"}, newest first
          </p>
        </div>
      </div>

      <ClanPills
        label="Filter by clan"
        faculties={faculties.error ? [] : faculties.data}
        selected={clan}
        onSelect={(code) => setParams(code ? { clan: code } : {}, { replace: true })}
        noneLabel="All clans"
      />

      <div className="feed-layout">
        <div>
          {/* Remounting per clan resets paging state without effects juggling it. */}
          <FeedResults key={clan ?? "all"} clan={clan} onTotal={setTotal} />
        </div>
        <LitterTypes />
      </div>
    </div>
  );
}

function LitterTypes() {
  const stats = useApi((signal) => api.stats(signal));
  if (!stats.data?.topTags.length) return null;
  return (
    <Panel as="div" className="feed-litter" title="Most reported litter">
      <p className="muted panel-note">All clans, last 14 days.</p>
      <LitterTypesChart tags={stats.data.topTags} />
    </Panel>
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
      <Columns
        minWidth={CARD_WIDTH}
        items={[
          ...photos.map((p) => <PhotoCard key={p.id} photo={p} />),
          ...(loading ? PLACEHOLDERS : []),
        ]}
      />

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
