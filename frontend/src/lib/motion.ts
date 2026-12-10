const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

/** CSS handles reduced motion in base.css; scripted animations have to ask. */
export function prefersReducedMotion(): boolean {
  return matchMedia(REDUCED_MOTION).matches;
}

export const easeOut = (t: number) => 1 - (1 - t) ** 3;
