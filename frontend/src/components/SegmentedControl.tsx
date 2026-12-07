import type { LucideIcon } from "lucide-react";
import "./SegmentedControl.css";

export interface Segment<T> {
  value: T;
  label: string;
  icon?: LucideIcon;
}

interface Props<T> {
  /** Names the group for screen readers, e.g. "District". */
  label: string;
  options: Segment<T>[];
  value: T;
  onChange: (value: T) => void;
  /** Icons only, with each label as the button's accessible name and tooltip. */
  iconOnly?: boolean;
  className?: string;
}

/** One choice from a few, every option visible: filters and view switches. */
export function SegmentedControl<T extends string | number>({
  label,
  options,
  value,
  onChange,
  iconOnly = false,
  className,
}: Props<T>) {
  return (
    <div role="group" aria-label={label} className={["segmented", className].filter(Boolean).join(" ")}>
      {options.map(({ value: option, label: optionLabel, icon: Icon }) => (
        <button
          key={option}
          type="button"
          aria-pressed={option === value}
          aria-label={iconOnly ? optionLabel : undefined}
          title={iconOnly ? optionLabel : undefined}
          className={iconOnly ? "segment-icon" : undefined}
          onClick={() => onChange(option)}
        >
          {Icon && <Icon size={16} aria-hidden />}
          {!iconOnly && optionLabel}
        </button>
      ))}
    </div>
  );
}
