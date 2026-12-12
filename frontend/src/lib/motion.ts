const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

/** CSS handles reduced motion in base.css; scripted animations have to ask. */
export function prefersReducedMotion(): boolean {
  return matchMedia(REDUCED_MOTION).matches;
}

export const easeOut = (t: number) => 1 - (1 - t) ** 3;

/** A brief pink outline that marks a value as just changed. The element needs a transparent outline to animate from. */
export function flashChange(el: Element) {
  el.animate({ outlineColor: ["var(--pink)", "var(--pink)", "transparent"] }, { duration: 900 });
}
