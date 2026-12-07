import { ChevronDown, CircleAlert } from "lucide-react";
import { useId, type ComponentProps, type ReactNode } from "react";

interface FieldProps {
  label: ReactNode;
  /** Shown under the control and read out with it, e.g. a password rule. */
  hint?: ReactNode;
  /** What to fix; marks the control invalid. */
  error?: string | null;
}

/** Ids that tie the control to its hint and error, so screen readers read them with it. */
function useField({ id, hint, error }: { id?: string; hint?: ReactNode; error?: string | null }) {
  const autoId = useId();
  const controlId = id ?? autoId;
  const hintId = hint ? `${controlId}-hint` : undefined;
  const errorId = error ? `${controlId}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;
  return {
    controlId,
    hintId,
    errorId,
    controlProps: { id: controlId, "aria-describedby": describedBy, "aria-invalid": error ? true : undefined },
  };
}

/** Label above the control, then the hint and error. */
function FieldShell({
  label,
  hint,
  error,
  controlId,
  hintId,
  errorId,
  children,
}: FieldProps & { controlId: string; hintId?: string; errorId?: string; children: ReactNode }) {
  return (
    <div className="field">
      <label htmlFor={controlId} className="field-label">
        {label}
      </label>
      {children}
      {hint && (
        <p id={hintId} className="field-hint">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="field-error">
          <CircleAlert size={14} aria-hidden />
          {error}
        </p>
      )}
    </div>
  );
}

export function TextField({ label, hint, error, id, className, ...input }: FieldProps & ComponentProps<"input">) {
  const { controlProps, ...shell } = useField({ id, hint, error });
  return (
    <FieldShell label={label} hint={hint} error={error} {...shell}>
      <input {...input} {...controlProps} className={["control", className].filter(Boolean).join(" ")} />
    </FieldShell>
  );
}

/** A native select with a chevron that follows the theme. */
export function Select({ className, ...select }: ComponentProps<"select">) {
  return (
    <span className={["select", className].filter(Boolean).join(" ")}>
      <select {...select} className="control" />
      <ChevronDown className="select-chevron" size={16} aria-hidden />
    </span>
  );
}
