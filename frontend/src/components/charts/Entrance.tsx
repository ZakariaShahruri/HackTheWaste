import { useEffect, useRef, useState, type HTMLAttributes } from "react";
import { EnteredContext } from "./entered";
import "./charts.css";

/**
 * Holds its content's entrance animations at their first frame until it
 * scrolls into view, then lets them play once.
 */
export function Entrance({ className, children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  const ref = useRef<HTMLDivElement>(null);
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setEntered(true);
        observer.disconnect();
      },
      { threshold: 0.2 },
    );
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);

  return (
    <EnteredContext value={entered}>
      <div {...rest} ref={ref} className={["entrance", className].filter(Boolean).join(" ")} data-entered={entered || undefined}>
        {children}
      </div>
    </EnteredContext>
  );
}
