import { LoaderCircle } from "lucide-react";
import type { ButtonHTMLAttributes } from "react";

/**
 * Links that look like buttons use the same classes directly
 * (`btn btn-secondary btn-sm`); this component adds the loading state.
 */
export type ButtonVariant = "primary" | "secondary" | "tertiary" | "reward";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: "sm" | "md";
  block?: boolean;
  /** Blocks repeat clicks and shows a spinner; the label should say what is happening. */
  loading?: boolean;
}

export function Button({
  variant = "primary",
  size = "md",
  block = false,
  loading = false,
  type = "button",
  disabled,
  className,
  children,
  ...rest
}: Props) {
  const classes = ["btn", `btn-${variant}`, size === "sm" && "btn-sm", block && "btn-block", className]
    .filter(Boolean)
    .join(" ");
  return (
    <button {...rest} type={type} className={classes} disabled={disabled || loading} aria-busy={loading || undefined}>
      {loading && <LoaderCircle className="btn-spinner" size={16} aria-hidden />}
      {children}
    </button>
  );
}
