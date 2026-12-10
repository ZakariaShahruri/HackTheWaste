import type { CSSProperties } from "react";
import type { StatsDto } from "../../api/types";
import { CountUp } from "./CountUp";
import { Entrance } from "./Entrance";
import "./PipelineFunnel.css";

interface Stage {
  label: string;
  value: number;
  /** How this stage follows from the one before it. */
  rate?: { value: number; format: (value: number) => string };
}

const percentOf = (part: number, whole: number) => (whole === 0 ? 0 : Math.round((part / whole) * 100));
const STAGE_MS = 280;

/** How many reports became hotspots, work orders and finished jobs. Every value is text, so the bars are decorative. */
export function PipelineFunnel({ stats }: { stats: StatsDto }) {
  const { totalReports, totalHotspots, totalOrders, completedOrders } = stats;
  const stages: Stage[] = [
    { label: "Reports", value: totalReports },
    // Several reports merge into one hotspot, so a percentage here would read as reports getting lost.
    {
      label: "Hotspots",
      value: totalHotspots,
      rate: { value: totalHotspots === 0 ? 0 : Math.round((totalReports / totalHotspots) * 10), format: (v) => `${(v / 10).toFixed(1)} reports each` },
    },
    { label: "Work orders", value: totalOrders, rate: { value: percentOf(totalOrders, totalHotspots), format: (v) => `${v}% of hotspots` } },
    { label: "Completed", value: completedOrders, rate: { value: percentOf(completedOrders, totalOrders), format: (v) => `${v}% of orders` } },
  ];
  const size = (stage: Stage) => Math.max(0.04, stage.value / Math.max(1, totalReports));

  return (
    <Entrance>
      <ol className="funnel">
        {stages.map((stage, i) => (
          <li key={stage.label} style={{ "--i": i } as CSSProperties}>
            <strong className="funnel-value">
              <CountUp value={stage.value} duration={500} delay={i * STAGE_MS} />
            </strong>
            <span className="funnel-label">{stage.label}</span>
            <span className="funnel-bars" aria-hidden>
              {i > 0 && <span className="funnel-join" style={{ "--from": size(stages[i - 1]), "--to": size(stage) } as CSSProperties} />}
              <span className="funnel-bar" style={{ "--to": size(stage) } as CSSProperties} />
            </span>
            <span className="funnel-rate">
              {stage.rate && <CountUp value={stage.rate.value} duration={500} delay={i * STAGE_MS + 200} format={stage.rate.format} />}
            </span>
          </li>
        ))}
      </ol>
    </Entrance>
  );
}
