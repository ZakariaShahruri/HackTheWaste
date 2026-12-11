import { Trophy } from "lucide-react";
import { Link } from "react-router";
import { api } from "../api/client";
import { AsyncContent } from "../components/AsyncContent";
import { ClanRace } from "../components/charts/ClanRace";
import { Panel } from "../components/Panel";
import { Podium } from "../components/Podium";
import { EmptyState, Skeleton } from "../components/States";
import { useApi } from "../hooks/useApi";
import { useClan } from "../hooks/useClan";
import "./LeaderboardPage.css";

const POLL = { pollMs: 10_000 };

export default function LeaderboardPage() {
  const board = useApi((signal) => api.leaderboard(signal), POLL);
  const { clan } = useClan();

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Clans</h1>
          <p className="muted page-subtitle">Every report scores points for a clan. The order changes as they come in.</p>
        </div>
      </div>

      <AsyncContent
        state={board}
        loading={<Skeleton count={2} className="clans-skeleton" />}
        empty={<div className="panel"><EmptyState icon={Trophy} title="No clans yet" /></div>}
      >
        {(entries) => (
          <div className="clans">
            <Panel className="clans-podium" title="Top three">
              <Podium entries={entries} />
            </Panel>
            <Panel className="clans-race" title={`All ${entries.length} clans`}>
              <ClanRace entries={entries} highlight={clan} />
            </Panel>
            <Panel className="clans-scoring" title="How clans score">
              <p className="clans-scoring-text">
                A report is worth 10 points on a clean street and up to 60 on a filthy one, so the worst spots are worth
                the most.
              </p>
              <Link to="/report" className="btn btn-secondary">Report litter</Link>
            </Panel>
          </div>
        )}
      </AsyncContent>
    </div>
  );
}
