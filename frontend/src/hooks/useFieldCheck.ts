import { useRef, useState, type RefObject } from "react";
import type { Check } from "../lib/validation";

/**
 * Inline validation for one field. It stays quiet while the field is first
 * filled in, checks it when it's left or the form is sent, and from then on
 * re-checks on every change, so the message goes as soon as it's fixed.
 */
export function useFieldCheck<T>(value: T, check: Check<T>) {
  const [checked, setChecked] = useState(false);
  const ref = useRef<HTMLInputElement>(null);
  const error = checked ? check(value) : null;

  return {
    /** Spread onto a TextField. */
    field: { ref, error, onBlur: () => setChecked((c) => c || value !== "") },
    /** Shows the error, if there is one, and says whether the value passes. */
    validate: () => {
      setChecked(true);
      return check(value) === null;
    },
  };
}

interface FieldCheck {
  field: { ref: RefObject<HTMLInputElement | null> };
  validate: () => boolean;
}

/** Shows every field's error at once and moves focus to the first one to fix. */
export function validateAll(...fields: FieldCheck[]): boolean {
  const invalid = fields.filter((f) => !f.validate());
  invalid[0]?.field.ref.current?.focus();
  return invalid.length === 0;
}
