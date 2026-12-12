import { CircleCheck, Gift } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router";
import { api } from "../api/client";
import type { HotspotDto, StreetSegmentDto } from "../api/types";
import { AsyncContent } from "../components/AsyncContent";
import { ClanCard } from "../components/ClanCard";
import { ClanLogo } from "../components/ClanLogo";
import { NextReward } from "../components/NextReward";
import { Panel } from "../components/Panel";
import { ScoreChip } from "../components/ScoreChip";
import { EmptyState, Skeleton } from "../components/States";
import { ClanRace, ClanRaceSkeleton } from "../components/charts/ClanRace";
import { StudentMap, type StreetPick } from "../components/Map/StudentMap";
import { useAuth } from "../context/auth";
import { useApi } from "../hooks/useApi";
import { useClan } from "../hooks/useClan";
import { standingOf, topClans } from "../lib/clans";
import { prefersReducedMotion } from "../lib/motion";
import { cleanest, dirtyStreets } from "../lib/scores";
import { readSpot } from "../lib/spot";
import "./StudentDashboard.css";

const CLANS_SHOWN = 5;
const STREETS_SHOWN = 6;
const POLL = { pollMs: 8000 };

export default function StudentDashboard() {
  const faculties = useApi((signal) => api.faculties(signal), POLL);
  const segments = useApi((signal) => api.segments(signal), POLL);
  const hotspots = useApi((signal) => api.activeHotspots(signal), POLL);
  const board = useApi((signal) => api.leaderboard(signal), POLL);
  const { clan, isYours, pick } = useClan();

  const [params] = useSearchParams();
  const spot = readSpot(params);
  const [street, setStreet] = useState<StreetPick>();
  const map = useRef<HTMLDivElement>(null);

  // A link to a spot opens on the map. It waits a frame, for the page to have been put at its top.
  const linked = spot !== null;
  useEffect(() => {
    if (!linked) return;
    const frame = requestAnimationFrame(() => map.current?.scrollIntoView({ block: "center" }));
    return () => cancelAnimationFrame(frame);
  }, [linked]);

  const showStreet = (id: number) => {
    setStreet({ id });
    map.current?.scrollIntoView({ block: "nearest", behavior: prefersReducedMotion() ? "auto" : "smooth" });
  };

  return (
    <div className="container split student-page">
      <div className="student-column">
        <ClanCard
          clans={faculties.error ? [] : faculties.data}
          standing={board.loading ? null : standingOf(board.data ?? [], clan)}
          picked={clan}
          isYours={isYours}
          onPick={pick}
        />
        <Panel title="Clan territories">
          <p className="muted panel-note">{cityNote(hotspots.data, segments.data)}</p>
          <div ref={map} className="student-map">
            <StudentMap
              faculties={faculties.data ?? []}
              segments={segments.data ?? []}
              hotspots={hotspots.data ?? []}
              selectedFaculty={clan}
              pickedStreet={street}
              reportedAt={spot}
            />
          </div>
        </Panel>
      </div>

      <div className="student-column">
        <OwnPoints />

        <Panel title="Streets to clean up">
          <p className="muted panel-note">Lowest score first. Pick one to see it on the map.</p>
          <AsyncContent
            state={segments}
            loading={<Skeleton count={STREETS_SHOWN} className="student-street-skeleton" />}
            isEmpty={(list) => dirtyStreets(list).length === 0}
            empty={<EmptyState icon={CircleCheck} title="Every street is clean">New reports can change that.</EmptyState>}
          >
            {(list) => (
              <ul className="list" aria-label="Streets to clean up">
                {dirtyStreets(list).slice(0, STREETS_SHOWN).map((s) => (
                  <li key={s.id}>
                    <button type="button" className="list-row" onClick={() => showStreet(s.id)}>
                      <StreetRow street={s} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </AsyncContent>
        </Panel>

        <Panel
          title="Clan race"
          action={<Link to="/student/leaderboard" className="text-link">All clans</Link>}
        >
          <AsyncContent state={board} empty={<EmptyState title="No clans yet" />} loading={<ClanRaceSkeleton rows={CLANS_SHOWN} />}>
            {(entries) => <ClanRace entries={topClans(entries, CLANS_SHOWN, clan)} highlight={clan} />}
          </AsyncContent>
        </Panel>
      </div>
    </div>
  );
}

/** "29 active hotspots. Cleanest street: Arenberg Campus." */
function cityNote(hotspots: HotspotDto[] | null, streets: StreetSegmentDto[] | null): string {
  if (!hotspots || !streets) return "Each clan's patch, with the streets and hotspots in it.";
  const best = cleanest(streets);
  const active = `${hotspots.length} active ${hotspots.length === 1 ? "hotspot" : "hotspots"}.`;
  return best ? `${active} Cleanest street: ${best.name}.` : active;
}

function StreetRow({ street: s }: { street: StreetSegmentDto }) {
  return (
    <>
      <span className="list-row-text">
        <strong>{s.name}</strong>
        <span className="muted student-street-clan">
          {s.facultyShortCode ? (
            <>
              <ClanLogo code={s.facultyShortCode} color={s.facultyColor} size={18} />
              Held by {s.facultyName}
            </>
          ) : (
            s.district
          )}
        </span>
      </span>
      <ScoreChip score={s.aiCleanlinessScore} />
    </>
  );
}

/** What the visitor's own points are good for, or how to start earning them. */
function OwnPoints() {
  const { user } = useAuth();
  const location = useLocation();
  const rewards = useApi((signal) => api.rewards(signal), { enabled: user !== null });

  if (user) {
    if (rewards.loading) return <Skeleton count={1} className="next-reward-skeleton" />;
    return rewards.data && <NextReward rewards={rewards.data} points={user.points} />;
  }
  return (
    <Panel title="Earn points of your own">
      <p className="muted panel-note">
        Reports you send while logged in also earn points for you, to spend on rewards in Leuven.
      </p>
      <div className="row">
        <Link to="/login" state={{ from: location }} className="btn btn-secondary">Log in</Link>
        <Link to="/market" className="btn btn-tertiary">
          <Gift size={18} aria-hidden />
          See the rewards
        </Link>
      </div>
    </Panel>
  );
}
