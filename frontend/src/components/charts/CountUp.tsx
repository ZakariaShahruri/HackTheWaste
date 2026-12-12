import { useContext, useEffect, useRef, useState } from "react";
import { easeOut, prefersReducedMotion } from "../../lib/motion";
import { EnteredContext } from "./entered";

interface Props {
  value: number;
  /** Milliseconds. */
  duration?: number;
  delay?: number;
  format?: (value: number) => string;
  /** False for a figure that is already known when it appears, so only later changes count. */
  fromZero?: boolean;
}

/** A number that counts up when its chart enters, and on from the old value when it changes. */
export function CountUp({ value, duration = 900, delay = 0, format = String, fromZero = true }: Props) {
  const entered = useContext(EnteredContext);
  const [still] = useState(prefersReducedMotion);
  const [shown, setShown] = useState(fromZero ? 0 : value);
  const shownRef = useRef(fromZero ? 0 : value);

  useEffect(() => {
    if (!entered || still) return;
    const from = shownRef.current;
    const start = performance.now() + (from === 0 ? delay : 0);
    let frame = requestAnimationFrame(function step(now) {
      const t = Math.min(1, Math.max(0, (now - start) / duration));
      shownRef.current = Math.round(from + (value - from) * easeOut(t));
      setShown(shownRef.current);
      if (t < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [value, duration, delay, entered, still]);

  return (
    <>
      <span className="num" aria-hidden>
        {format(still ? value : shown)}
      </span>
      {/* Screen readers get the number itself, not every step towards it. */}
      <span className="visually-hidden">{format(value)}</span>
    </>
  );
}
