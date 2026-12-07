import type { HTMLAttributes } from "react";
import "./Badge.css";

export type BadgeTone = "neutral" | "success" | "warning" | "danger" | "info";

interface Props extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

/** A short label on a tinted background: a status, priority, category or score. */
export function Badge({ tone = "neutral", className, ...rest }: Props) {
  return <span {...rest} className={["badge", `badge-${tone}`, className].filter(Boolean).join(" ")} />;
}
