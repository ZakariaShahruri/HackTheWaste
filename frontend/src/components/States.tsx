import { CircleAlert, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "./Button";
import "./States.css";

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="state state-error">
      <span className="state-icon">
        <CircleAlert size={24} aria-hidden />
      </span>
      <div className="state-title">Couldn't load this</div>
      <div className="state-detail">{message}</div>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, children }: { icon?: LucideIcon; title: string; children?: ReactNode }) {
  return (
    <div className="state">
      {Icon && (
        <span className="state-icon">
          <Icon size={24} aria-hidden />
        </span>
      )}
      <div className="state-title">{title}</div>
      {children && <div className="state-detail">{children}</div>}
    </div>
  );
}

/** Grey pulsing placeholders, shaped by `className`, while the first result loads. */
export function Skeleton({ count = 3, className = "skeleton-row" }: { count?: number; className?: string }) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className={`skeleton ${className}`} aria-hidden />
      ))}
    </>
  );
}
