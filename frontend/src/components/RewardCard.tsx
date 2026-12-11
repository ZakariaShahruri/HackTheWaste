import { Beer, Bike, BookOpen, Gift, Landmark, Shirt, Ticket, Utensils, type LucideIcon } from "lucide-react";
import { useState, type CSSProperties } from "react";
import { Link, useLocation } from "react-router";
import type { RewardItemDto } from "../api/types";
import { Button } from "./Button";
import "./RewardCard.css";

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  Drinks: Beer,
  Food: Utensils,
  Transport: Bike,
  Study: BookOpen,
  Entertainment: Ticket,
  Experience: Landmark,
  Merch: Shirt,
};

interface Props {
  reward: RewardItemDto;
  /** The visitor's balance; null when they're not logged in. */
  points: number | null;
  busy: boolean;
  onRedeem: (reward: RewardItemDto) => void;
}

export function RewardCard({ reward, points, busy, onRedeem }: Props) {
  const CategoryIcon = CATEGORY_ICONS[reward.category] ?? Gift;
  const soldOut = reward.stock <= 0;

  return (
    <article className={`panel reward${soldOut ? " reward-sold-out" : ""}`}>
      <div className="reward-head">
        <span className="reward-icon">
          <CategoryIcon size={24} aria-hidden />
        </span>
        <div>
          <h3 className="reward-title">{reward.title}</h3>
          <p className="reward-by">
            {reward.category} · {reward.sponsor}
          </p>
        </div>
      </div>
      <p className="reward-description">{reward.description}</p>
      <div className="reward-foot">
        <div>
          <div className="reward-cost">
            <strong className="num">{reward.costPoints}</strong> pts
          </div>
          <div className="reward-stock">{soldOut ? "Sold out" : `${reward.stock} left`}</div>
        </div>
        {!soldOut && <RewardAction reward={reward} points={points} busy={busy} onRedeem={onRedeem} />}
      </div>
    </article>
  );
}

/** Redeeming, or what's still in the way of it. */
function RewardAction({ reward, points, busy, onRedeem }: Props) {
  const location = useLocation();
  // "backed out" puts the focus back on the button that asked.
  const [step, setStep] = useState<"start" | "confirm" | "backed out">("start");

  if (points === null) {
    return (
      <Link to="/login" state={{ from: location }} className="btn btn-secondary btn-sm">
        Log in to redeem
      </Link>
    );
  }

  if (points < reward.costPoints) {
    return (
      <div className="reward-progress">
        <span>{reward.costPoints - points} pts to go</span>
        <span className="reward-track" aria-hidden style={{ "--share": points / reward.costPoints } as CSSProperties} />
      </div>
    );
  }

  // It spends points, so it takes a second click.
  if (step === "confirm") {
    return (
      <div className="reward-confirm">
        <Button variant="secondary" autoFocus onClick={() => setStep("backed out")}>
          Cancel
        </Button>
        <Button
          variant="reward"
          onClick={() => {
            setStep("start");
            onRedeem(reward);
          }}
        >
          Spend {reward.costPoints} pts
        </Button>
      </div>
    );
  }

  return (
    <Button variant="reward" loading={busy} autoFocus={step === "backed out"} onClick={() => setStep("confirm")}>
      {busy ? "Redeeming…" : "Redeem"}
    </Button>
  );
}
