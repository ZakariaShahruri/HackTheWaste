import type { LucideIcon } from "lucide-react";
import { NavLink } from "react-router";
import "./TabBar.css";

export interface Tab {
  to: string;
  label: string;
  icon: LucideIcon;
  /** The one action that stands out, in the middle of the bar. */
  emphasis?: boolean;
}

/** The main pages along the bottom of a phone or tablet. */
export function TabBar({ tabs }: { tabs: Tab[] }) {
  return (
    <nav className="tabbar" aria-label="Main">
      {tabs.map(({ to, label, icon: Icon, emphasis }) => (
        <NavLink key={to} to={to} end className={emphasis ? "tab tab-emphasis" : "tab"}>
          <span className="tab-icon">
            <Icon size={22} aria-hidden />
          </span>
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
