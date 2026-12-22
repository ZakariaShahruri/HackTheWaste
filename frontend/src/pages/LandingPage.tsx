import { ArrowRight, Building2, Camera, ClipboardCheck, ScanSearch, Trophy, type LucideIcon } from "lucide-react";
import { Link } from "react-router";
import { api } from "../api/client";
import type { FeedItemDto, FeedPage } from "../api/types";
import logo from "../assets/brand/logo.svg";
import logoDark from "../assets/brand/logo-dark.svg";
import { AsyncContent } from "../components/AsyncContent";
import { ClanLogo } from "../components/ClanLogo";
import { Kpi } from "../components/Kpi";
import { ReportActions } from "../components/landing/ReportActions";
import { PhotoCard } from "../components/PhotoCard";
import { EmptyState, Skeleton } from "../components/States";
import { useApi, type AsyncState } from "../hooks/useApi";
import { cleanlinessBand } from "../lib/scores";
import { useTheme } from "../lib/theme";
import { timeAgo } from "../lib/time";
import "./LandingPage.css";

const POLL = { pollMs: 10_000 };

export default function LandingPage() {
  const theme = useTheme();
  const feed = useApi((signal) => api.feed(0, 3, undefined, signal), POLL);

  return (
    <div className="container landing">
      <section className="landing-hero">
        <div className="landing-hero-text">
          <p className="landing-eyebrow">Stad Leuven · Hack the Waste 2026</p>
          <h1>Send one photo, and Leuven knows where to clean.</h1>
          <p className="landing-lede">
            AI scores every litter report, reports on the same spot add up to a work order for the city's
            crews, and students earn points for their clan.
          </p>
          <ReportActions help />
        </div>
        {/* The top bar already names the site, so the lock-up is decoration here. */}
        <img
          className="landing-logo"
          src={theme === "dark" ? logoDark : logo}
          width={1416}
          height={1100}
          alt=""
          fetchPriority="high"
        />
      </section>

      <LiveNumbers newest={feed.data?.content[0]} />
      <HowItWorks />
      <Audiences />
      <LatestReports feed={feed} />

      <section className="panel landing-closing" aria-labelledby="closing-title">
        <div>
          <h2 id="closing-title">Seen litter on your way?</h2>
          <p className="muted">A photo and a pin are all it takes, and you don't need an account.</p>
        </div>
        <ReportActions />
      </section>
    </div>
  );
}

/** Social proof that's real: the same numbers the city dashboard shows, refreshed while you read. */
function LiveNumbers({ newest }: { newest?: FeedItemDto }) {
  const { data: stats } = useApi((signal) => api.stats(signal), POLL);
  const { data: clans } = useApi((signal) => api.leaderboard(signal), POLL);
  const top = clans?.[0];

  return (
    <section className="landing-section" aria-labelledby="live-title">
      <h2 id="live-title" className="landing-live-title">
        {/* Re-mounted on each new report, so the dot pings once when the count changes. */}
        <span className="live-dot" key={stats?.totalReports} aria-hidden />
        Live from Leuven
      </h2>
      <div className="kpi-grid">
        <Kpi label="Reports" value={stats && stats.totalReports} to="/feed">
          {newest && `Latest ${timeAgo(newest.reportedAt)}`}
        </Kpi>
        <Kpi label="Hotspots to clean" value={stats && stats.openHotspots} to="/pro/map">
          Reported, not cleaned yet
        </Kpi>
        <Kpi label="City cleanliness" value={stats && Math.round(stats.avgCleanliness)} unit="/100" to="/pro/streets">
          {stats && `${cleanlinessBand(stats.avgCleanliness).label}, on average`}
        </Kpi>
        <Kpi label="Top clan" value={top ? top.points : null} unit="pts" to="/student/leaderboard">
          {top && (
            <span className="landing-top-clan">
              <ClanLogo code={top.shortCode} color={top.color} size={20} />
              {top.name}
            </span>
          )}
        </Kpi>
      </div>
    </section>
  );
}

const STEPS: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: Camera,
    title: "Snap the litter",
    text: "Send a photo and a location pin on WhatsApp, or upload one here in your browser.",
  },
  {
    icon: ScanSearch,
    title: "AI scores the spot",
    text: "It rates the photo from 0 (filthy) to 100 (clean). Reports within 40 m join one hotspot.",
  },
  {
    icon: ClipboardCheck,
    title: "Crews clean it up",
    text: "At 3 reports a spot that isn't clean becomes a work order for the city's crews, and your clan earns points.",
  },
];

function HowItWorks() {
  return (
    <section className="landing-section" aria-labelledby="how-title">
      <h2 id="how-title">How it works</h2>
      <ol className="landing-steps">
        {STEPS.map(({ icon: Icon, title, text }) => (
          <li key={title}>
            <span className="landing-step-icon">
              <Icon size={20} aria-hidden />
            </span>
            <h3>{title}</h3>
            <p>{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

const AUDIENCES: { to: string; tone: string; icon: LucideIcon; title: string; text: string; pages: string; go: string }[] = [
  {
    to: "/pro",
    tone: "city",
    icon: Building2,
    title: "City teams",
    text: "Find the dirtiest streets, see where litter is likely to turn up next, and work through the crews' queue.",
    pages: "Overview · Map · Streets · Work orders",
    go: "Open the city dashboard",
  },
  {
    to: "/student",
    tone: "student",
    icon: Trophy,
    title: "Students",
    text: "Pick your clan, claim streets on the map, climb the leaderboard and spend your points on rewards.",
    pages: "Map · Clans · Feed · Rewards",
    go: "Open the student app",
  },
];

function Audiences() {
  return (
    <section className="landing-section" aria-labelledby="audiences-title">
      <h2 id="audiences-title">One map, two views</h2>
      <div className="landing-audiences">
        {AUDIENCES.map(({ to, tone, icon: Icon, title, text, pages, go }) => (
          <Link key={to} to={to} className={`panel landing-audience landing-audience-${tone}`}>
            <span className="landing-audience-icon">
              <Icon size={22} aria-hidden />
            </span>
            <h3>{title}</h3>
            <p>{text}</p>
            <p className="landing-audience-pages">{pages}</p>
            <span className="landing-audience-go">
              {go}
              <ArrowRight size={16} aria-hidden />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

function LatestReports({ feed }: { feed: AsyncState<FeedPage> }) {
  return (
    <section className="landing-section" aria-labelledby="latest-title">
      <div className="landing-section-head">
        <h2 id="latest-title">Latest reports</h2>
        <Link to="/feed" className="text-link">
          See all
          <ArrowRight size={16} aria-hidden />
        </Link>
      </div>
      <AsyncContent
        state={feed}
        isEmpty={(page) => page.content.length === 0}
        empty={
          <div className="panel">
            <EmptyState icon={Camera} title="No reports yet">
              Send one on WhatsApp or from your browser to see it here.
            </EmptyState>
          </div>
        }
        loading={<div className="landing-reports"><Skeleton count={3} className="feed-card feed-skeleton" /></div>}
      >
        {(page) => (
          <div className="landing-reports">
            {page.content.map((p) => (
              <PhotoCard key={p.id} photo={p} />
            ))}
          </div>
        )}
      </AsyncContent>
    </section>
  );
}
