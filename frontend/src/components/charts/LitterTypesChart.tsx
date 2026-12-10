import type { CSSProperties } from "react";
import type { TagCount } from "../../api/types";
import { CountUp } from "./CountUp";
import { Entrance } from "./Entrance";
import "./LitterTypesChart.css";

/** "food_waste" → "Food waste" */
function readable(tag: string): string {
  const words = tag.replaceAll("_", " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/** The litter types in the most reports, most common first. */
export function LitterTypesChart({ tags }: { tags: TagCount[] }) {
  const max = Math.max(1, ...tags.map((t) => t.reports));
  return (
    <Entrance>
      <ol className="litter">
        {tags.map(({ tag, reports }, i) => (
          <li key={tag} style={{ "--i": i, "--share": reports / max } as CSSProperties}>
            <span className="litter-name">{readable(tag)}</span>
            <span className="litter-bar" aria-hidden />
            <strong className="litter-value">
              <CountUp value={reports} duration={650} delay={i * 90} />
              <span className="visually-hidden"> reports</span>
            </strong>
          </li>
        ))}
      </ol>
    </Entrance>
  );
}
