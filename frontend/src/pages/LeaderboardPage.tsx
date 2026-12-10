import { Camera, Trophy } from "lucide-react";
import { Link } from "react-router";
import { api } from "../api/client";
import { useApi } from "../hooks/useApi";
import { AsyncContent } from "../components/AsyncContent";
import { ClanRace } from "../components/charts/ClanRace";
import { EmptyState } from "../components/States";

const POLL = { pollMs: 10_000 };

export default function LeaderboardPage() {
  const board = useApi((signal) => api.leaderboard(signal), POLL);

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Faculty clans · Leuven Go</h1>
          <div className="muted page-subtitle">
            Every report scores points for your faculty. Cleaner streets win.
          </div>
        </div>
        <Link to="/report" className="btn btn-primary btn-sm">
          <Camera size={16} aria-hidden />
          Report litter
        </Link>
      </div>

      <section className="panel">
        <AsyncContent state={board} empty={<EmptyState icon={Trophy} title="No clans yet" />}>
          {(entries) => <ClanRace entries={entries} />}
        </AsyncContent>
      </section>
    </div>
  );
}
