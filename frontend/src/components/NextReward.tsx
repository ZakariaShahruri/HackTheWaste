import type { CSSProperties } from "react";
import type { RewardItemDto } from "../api/types";
import { nextReward } from "../lib/rewards";
import { CountUp } from "./charts/CountUp";
import { Entrance } from "./charts/Entrance";
import "./NextReward.css";

/** Progress to the next reward, with a tick at each one the points already buy. Nothing once they buy them all. */
export function NextReward({ rewards, points }: { rewards: RewardItemDto[]; points: number }) {
  const next = nextReward(rewards, points);
  if (!next) return null;

  const at = (cost: number) => `${(cost / next.costPoints) * 100}%`;
  const unlocked = [...new Set(rewards.filter((r) => r.stock > 0 && r.costPoints <= points).map((r) => r.costPoints))];

  return (
    <section className="panel next-reward" aria-labelledby="next-reward">
      <Entrance>
        <div className="spread">
          <h2 id="next-reward" className="next-reward-title">
            Next: {next.title}
          </h2>
          <span className="next-reward-points">
            <strong>
              <CountUp value={points} duration={1000} />
            </strong>{" "}
            / {next.costPoints} pts
          </span>
        </div>
        <div
          className="next-reward-track"
          role="progressbar"
          aria-labelledby="next-reward"
          aria-valuemin={0}
          aria-valuemax={next.costPoints}
          aria-valuenow={points}
          aria-valuetext={`${points} of ${next.costPoints} points`}
        >
          <div className="next-reward-fill" style={{ width: at(points) }} />
          {unlocked.map((cost) => (
            <span key={cost} className="next-reward-tick" style={{ "--at": at(cost) } as CSSProperties} />
          ))}
        </div>
        <p className="muted next-reward-left">
          {next.costPoints - points} pts to go
          {unlocked.length === 1 && ". The mark is a reward you can already get"}
          {unlocked.length > 1 && ". Each mark is a reward you can already get"}.
        </p>
      </Entrance>
    </section>
  );
}
