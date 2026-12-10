import { useEffect, useRef, useState, type RefObject } from "react";

/**
 * An element's width in pixels, 0 until it's measured. Charts draw at their real
 * size instead of scaling a viewBox, so their text stays readable on a phone.
 */
export function useWidth<T extends HTMLElement>(): [RefObject<T | null>, number] {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      // A hidden element measures 0; keeping the last width spares the chart a redraw from scratch.
      setWidth((last) => Math.floor(entry.contentRect.width) || last);
    });
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);

  return [ref, width];
}
