import { Gift, Ticket } from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useLocation } from "react-router";
import { api } from "../api/client";
import { errorMessage } from "../api/http";
import type { RedemptionDto, RewardItemDto } from "../api/types";
import { AsyncContent } from "../components/AsyncContent";
import { NextReward } from "../components/NextReward";
import { Panel } from "../components/Panel";
import { RewardCard } from "../components/RewardCard";
import { SegmentedControl } from "../components/SegmentedControl";
import { EmptyState, Skeleton } from "../components/States";
import { VoucherList } from "../components/VoucherList";
import { useAuth } from "../context/auth";
import { useToast } from "../context/toast";
import { useApi } from "../hooks/useApi";
import { splitByReach } from "../lib/rewards";
import "./MarketplacePage.css";

const EVERYTHING = "ALL";

export default function MarketplacePage() {
  const { user, setPoints } = useAuth();
  const location = useLocation();
  const rewards = useApi((signal) => api.rewards(signal));
  const mine = useApi(
    (signal) => (user ? api.myRedemptions(signal) : Promise.resolve([] as RedemptionDto[])),
    { key: user?.id },
  );
  const [category, setCategory] = useState(EVERYTHING);
  const [busyId, setBusyId] = useState<number | null>(null);
  const toast = useToast();

  const categories = useMemo(() => {
    const names = [...new Set(rewards.data?.map((r) => r.category))].sort();
    return [{ value: EVERYTHING, label: "Everything" }, ...names.map((name) => ({ value: name, label: name }))];
  }, [rewards.data]);

  const redeem = async (reward: RewardItemDto) => {
    setBusyId(reward.id);
    try {
      const { redemption, pointsLeft } = await api.redeemReward(reward.id);
      setPoints(pointsLeft);
      toast({
        tone: "success",
        title: `${redemption.title} is yours`,
        body: (
          <>
            Show <code className="voucher-code">{redemption.voucherCode}</code> at {redemption.sponsor}. It's saved
            under My vouchers.
          </>
        ),
      });
      mine.refetch();
    } catch (e) {
      toast({ tone: "error", title: `Couldn't redeem ${reward.title}`, body: errorMessage(e) });
    } finally {
      setBusyId(null);
      rewards.refetch();
    }
  };

  const vouchers = (user && mine.data) || [];
  const grid = (list: RewardItemDto[]) => (
    <div className="reward-grid">
      {list.map((r) => (
        <RewardCard
          key={r.id}
          reward={r}
          points={user?.points ?? null}
          busy={busyId === r.id}
          onRedeem={(reward) => void redeem(reward)}
        />
      ))}
    </div>
  );

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Rewards</h1>
          <p className="muted page-subtitle">
            {user
              ? "Every report you send while logged in earns you points."
              : "Log in and report litter to earn points, then spend them in Leuven."}
          </p>
        </div>
        {!user && (
          <Link to="/login" state={{ from: location }} className="btn btn-primary">
            Log in
          </Link>
        )}
        {vouchers.length > 0 && (
          <a href="#vouchers" className="btn btn-secondary">
            <Ticket size={18} aria-hidden />
            My vouchers ({vouchers.length})
          </a>
        )}
      </div>

      {user && rewards.data && <NextReward rewards={rewards.data} points={user.points} />}

      <SegmentedControl label="Category" options={categories} value={category} onChange={setCategory} />

      <AsyncContent
        state={rewards}
        loading={<div className="reward-grid reward-section"><Skeleton count={6} className="reward-skeleton" /></div>}
        empty={<div className="panel reward-section"><EmptyState icon={Gift} title="No rewards on offer right now" /></div>}
      >
        {(all) => {
          const shown = all.filter((r) => category === EVERYTHING || r.category === category);
          const { now, later } = splitByReach(shown, user?.points ?? 0);
          return (
            <>
              {now.length > 0 && (
                <section className="reward-section">
                  <h2 className="reward-heading">Yours right now</h2>
                  {grid(now)}
                </section>
              )}
              {later.length > 0 && (
                <section className="reward-section">
                  <h2 className="reward-heading">{user ? "Keep collecting" : "What your points buy"}</h2>
                  {grid(later)}
                </section>
              )}
            </>
          );
        }}
      </AsyncContent>

      {vouchers.length > 0 && (
        <Panel id="vouchers" className="reward-section" title="My vouchers">
          <VoucherList redemptions={vouchers} />
        </Panel>
      )}
    </div>
  );
}
