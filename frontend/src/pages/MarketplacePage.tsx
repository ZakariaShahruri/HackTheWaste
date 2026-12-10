import { Gift } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router";
import { api } from "../api/client";
import { errorMessage } from "../api/http";
import type { RedemptionDto, RewardItemDto } from "../api/types";
import { AsyncContent } from "../components/AsyncContent";
import { NextReward } from "../components/NextReward";
import { RewardCard } from "../components/RewardCard";
import { SegmentedControl } from "../components/SegmentedControl";
import { EmptyState, Skeleton } from "../components/States";
import { VoucherList } from "../components/VoucherList";
import { useAuth } from "../context/auth";
import { useToast } from "../context/toast";
import { useApi } from "../hooks/useApi";
import { redeemBlocker } from "../lib/rewards";
import "./MarketplacePage.css";

export default function MarketplacePage() {
  const { user, setPoints } = useAuth();
  const rewards = useApi((signal) => api.rewards(signal));
  const mine = useApi(
    (signal) => (user ? api.myRedemptions(signal) : Promise.resolve([] as RedemptionDto[])),
    { key: user?.id },
  );
  const [category, setCategory] = useState("ALL");
  const [busyId, setBusyId] = useState<number | null>(null);
  const toast = useToast();

  const categories = useMemo(() => {
    const set = new Set<string>();
    rewards.data?.forEach((r) => set.add(r.category));
    return [
      { value: "ALL", label: "Everything" },
      ...Array.from(set)
        .sort()
        .map((c) => ({ value: c, label: c })),
    ];
  }, [rewards.data]);

  const visible = (rewards.data ?? []).filter(
    (r) => category === "ALL" || r.category === category,
  );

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
            under My rewards.
          </>
        ),
      });
      rewards.refetch();
      mine.refetch();
    } catch (e) {
      toast({ tone: "error", title: `Couldn't redeem ${reward.title}`, body: errorMessage(e) });
      rewards.refetch();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Reward marketplace</h1>
          <div className="muted page-subtitle">
            {user
              ? `You have ${user.points} pts. Every report you send while logged in earns more.`
              : "Log in and report litter to earn points, then spend them on Leuven perks."}
          </div>
        </div>
        <Link to="/student" className="btn btn-secondary btn-sm">
          Back to map
        </Link>
      </div>

      {user && rewards.data && <NextReward rewards={rewards.data} points={user.points} />}

      <SegmentedControl label="Category" options={categories} value={category} onChange={setCategory} />

      <AsyncContent
        state={rewards}
        loading={<div className="reward-grid"><Skeleton count={3} className="reward-skeleton" /></div>}
        empty={<div className="panel"><EmptyState icon={Gift} title="No rewards on offer right now" /></div>}
      >
        {() => (
          <section className="reward-grid">
            {visible.map((r) => (
              <RewardCard
                key={r.id}
                reward={r}
                blocker={redeemBlocker(r, user)}
                busy={busyId === r.id}
                onRedeem={(reward) => void redeem(reward)}
              />
            ))}
          </section>
        )}
      </AsyncContent>

      {user && (mine.data?.length ?? 0) > 0 && (
        <section style={{ marginTop: 32 }}>
          <h2 style={{ fontSize: 20 }}>My rewards</h2>
          <VoucherList redemptions={mine.data ?? []} />
        </section>
      )}
    </div>
  );
}
