import { ArrowRight, Minus, TrendingDown, TrendingUp } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router";
import type { Trend } from "../lib/trends";
import { CountUp } from "./charts/CountUp";
import { Skeleton } from "./States";
import "./Kpi.css";

interface Props {
  label: string;
  /** Null until it has loaded. */
  value: number | null;
  unit?: string;
  /** What to make of the number: a `TrendNote` or a few words. */
  children?: ReactNode;
  /** The page with the detail behind the number; the whole tile links there. */
  to?: string;
}

/** A headline number that counts up, with its context under it. */
export function Kpi({ label, value, unit, children, to }: Props) {
  const content = (
    <>
      <span className="kpi-label">
        {label}
        {to && <ArrowRight size={16} aria-hidden />}
      </span>
      {value === null ? (
        <Skeleton count={1} className="kpi-skeleton" />
      ) : (
        <>
          <strong className="kpi-value">
            <CountUp value={value} />
            {unit && <span className="kpi-unit">{unit}</span>}
          </strong>
          <span className="kpi-note">{children}</span>
        </>
      )}
    </>
  );
  return to ? <Link to={to} className="panel kpi">{content}</Link> : <div className="panel kpi">{content}</div>;
}

interface TrendNoteProps {
  trend: Trend;
  /** Colours the change. Leave out when neither direction is good news. */
  goodWhen?: "up" | "down";
  /** What it's compared with, e.g. "a week ago". */
  than: string;
}

/** "3 more than a week ago", with an arrow. */
export function TrendNote({ trend: { now, before }, goodWhen, than }: TrendNoteProps) {
  const change = now - before;
  if (change === 0) {
    return (
      <>
        <Minus size={16} aria-hidden /> Same as {than}
      </>
    );
  }
  const direction = change > 0 ? "up" : "down";
  const Icon = change > 0 ? TrendingUp : TrendingDown;
  const tone = goodWhen && (goodWhen === direction ? "kpi-good" : "kpi-bad");
  return (
    <>
      <Icon size={16} className={tone} aria-hidden />
      <span>
        <span className={tone}>{Math.abs(change)} {change > 0 ? "more" : "fewer"}</span> than {than}
      </span>
    </>
  );
}
