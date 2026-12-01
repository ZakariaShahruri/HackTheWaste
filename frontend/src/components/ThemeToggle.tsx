import { Monitor, Moon, Sun, type LucideIcon } from "lucide-react";
import { setPreference, useThemePreference, type ThemePreference } from "../lib/theme";
import "./ThemeToggle.css";

const OPTIONS: { value: ThemePreference; label: string; Icon: LucideIcon }[] = [
  { value: "system", label: "Match system theme", Icon: Monitor },
  { value: "light", label: "Light theme", Icon: Sun },
  { value: "dark", label: "Dark theme", Icon: Moon },
];

/** System, light or dark in one click each, instead of a cycling button whose next state you have to guess. */
export function ThemeToggle() {
  const preference = useThemePreference();
  return (
    <div className="theme-toggle" role="group" aria-label="Theme">
      {OPTIONS.map(({ value, label, Icon }) => (
        <button
          key={value}
          type="button"
          aria-label={label}
          title={label}
          aria-pressed={preference === value}
          onClick={() => setPreference(value)}
        >
          <Icon size={16} aria-hidden />
        </button>
      ))}
    </div>
  );
}
