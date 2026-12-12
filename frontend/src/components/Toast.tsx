import { CircleAlert, CircleCheck, X } from "lucide-react";
import { useEffect, useState } from "react";
import type { ToastOptions } from "../context/toast";
import { prefersReducedMotion } from "../lib/motion";
import "./Toast.css";

/** Long enough to read a voucher code; paused while the pointer or focus is on the toast. */
export const SUCCESS_TOAST_MS = 10_000;

/** Matches the toast-out animation in Toast.css. */
export const TOAST_EXIT_MS = 200;

interface Props extends ToastOptions {
  id: number;
  /** Stable across renders, so a new toast doesn't restart this one's timer. */
  onDismiss: (id: number) => void;
}

/** Errors stay until dismissed, so a failure is never missed. */
export function Toast({ id, tone, title, body, onDismiss }: Props) {
  const [paused, setPaused] = useState(false);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (tone === "error" || paused || leaving) return;
    const timer = setTimeout(() => setLeaving(true), SUCCESS_TOAST_MS);
    return () => clearTimeout(timer);
  }, [tone, paused, leaving]);

  // Stays in the list until its fade-out has played.
  useEffect(() => {
    if (!leaving) return;
    if (prefersReducedMotion()) {
      onDismiss(id);
      return;
    }
    const timer = setTimeout(() => onDismiss(id), TOAST_EXIT_MS);
    return () => clearTimeout(timer);
  }, [id, leaving, onDismiss]);

  const Icon = tone === "error" ? CircleAlert : CircleCheck;
  return (
    <div
      className={`toast toast-${tone}${leaving ? " toast-leaving" : ""}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <Icon className="toast-icon" size={20} aria-hidden />
      <div className="toast-content">
        <div className="toast-title">{title}</div>
        {body && <div className="toast-body">{body}</div>}
      </div>
      <button type="button" className="toast-close" aria-label="Dismiss" onClick={() => setLeaving(true)}>
        <X size={16} aria-hidden />
      </button>
    </div>
  );
}
