import { Monitor, Moon, Sun } from "lucide-react";
import { setPreference, useThemePreference, type ThemePreference } from "../lib/theme";
import { SegmentedControl, type Segment } from "./SegmentedControl";
import "./ThemeToggle.css";

const OPTIONS: Segment<ThemePreference>[] = [
  { value: "system", label: "Match system theme", icon: Monitor },
  { value: "light", label: "Light theme", icon: Sun },
  { value: "dark", label: "Dark theme", icon: Moon },
];

/** System, light or dark in one click each, instead of a cycling button whose next state you have to guess. */
export function ThemeToggle() {
  const preference = useThemePreference();
  return (
    <SegmentedControl
      label="Theme"
      iconOnly
      options={OPTIONS}
      value={preference}
      onChange={setPreference}
      className="theme-toggle"
    />
  );
}
