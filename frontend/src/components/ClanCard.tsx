import { Camera } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import type { FacultyDto } from "../api/types";
import type { Standing } from "../lib/clans";
import { Button } from "./Button";
import { ClanLogo } from "./ClanLogo";
import { ClanPills } from "./ClanPills";
import { CountUp } from "./charts/CountUp";
import { Skeleton } from "./States";
import "./ClanCard.css";

interface Props {
  /** Null while they load. */
  clans: FacultyDto[] | null;
  /** Null while the leaderboard loads, undefined when the clan isn't on it. */
  standing?: Standing | null;
  picked?: string;
  isYours: boolean;
  onPick: (code: string) => void;
}

/** How a clan is doing, or the clans to choose from when there's none yet. */
export function ClanCard({ clans, standing, picked, isYours, onPick }: Props) {
  const [choosing, setChoosing] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const justPicked = useRef(false);
  const open = choosing || !picked;

  // The pills go away once one is pressed, so focus moves on to the clan it chose.
  useEffect(() => {
    if (!justPicked.current) return;
    justPicked.current = false;
    heading.current?.focus();
  }, [picked, choosing]);

  const pick = (code: string | undefined) => {
    justPicked.current = true;
    if (code) onPick(code);
    setChoosing(false);
  };

  const clan = clans?.find((c) => c.shortCode === picked);

  return (
    <section className="panel clan-card">
      <div className="clan-card-head">
        {picked && <ClanLogo code={picked} color={clan?.color} size={56} />}
        <div className="clan-card-name">
          {picked && <p className="panel-eyebrow">{isYours ? "Your clan" : "Looking at"}</p>}
          <h1 className="page-title" ref={heading} tabIndex={-1}>
            {clan?.name ?? picked ?? "Pick your clan, claim your streets"}
          </h1>
        </div>
      </div>

      {picked && standing === null && <Skeleton count={1} className="clan-standing-skeleton" />}
      {standing && <Progress standing={standing} clans={clans?.length ?? 0} />}

      {open && <ClanPills label="Pick a clan" faculties={clans} selected={picked} onSelect={pick} />}

      {picked && (
        <div className="row clan-card-actions">
          <Link to="/report" className="btn btn-primary">
            <Camera size={18} aria-hidden />
            Report litter
          </Link>
          <Button variant="tertiary" aria-expanded={choosing} onClick={() => setChoosing((c) => !c)}>
            {choosing ? "Keep this clan" : "Switch clan"}
          </Button>
        </div>
      )}
    </section>
  );
}

function Progress({ standing: { clan, next, lead }, clans }: { standing: Standing; clans: number }) {
  return (
    <>
      <dl className="clan-figures">
        <div>
          <dt>Rank</dt>
          <dd>
            #<CountUp value={clan.rank} /> <span className="clan-figure-unit">of {clans}</span>
          </dd>
        </div>
        <div>
          <dt>Clan points</dt>
          <dd>
            <CountUp value={clan.points} />
          </dd>
        </div>
      </dl>
      <p className="clan-gap">{next ? behind(next) : ahead(lead ?? 0)}</p>
    </>
  );
}

const behind = ({ name, gap }: { name: string; gap: number }) =>
  gap === 0 ? `Level with ${name}. One more report takes you past them.` : `${gap} pts behind ${name}.`;

const ahead = (lead: number) => (lead === 0 ? "Sharing the top spot." : `In the lead by ${lead} pts.`);
