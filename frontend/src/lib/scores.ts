/**
 * The measured cleanliness bands on the 0–100 scale (100 = clean), cleanest
 * first. Labels match the backend's CleanlinessScale.label(); colours are the
 * --score-* tokens.
 */
export const CLEANLINESS_BANDS = [
  { key: "clean", min: 80, range: "80–100", label: "Clean" },
  { key: "mild", min: 60, range: "60–79", label: "Mild litter" },
  { key: "moderate", min: 40, range: "40–59", label: "Moderate waste" },
  { key: "critical", min: 0, range: "0–39", label: "Critical" },
] as const;

export const UNSCORED = { key: "unscored", label: "Not scored yet" } as const;

export type CleanlinessBand = (typeof CLEANLINESS_BANDS)[number] | typeof UNSCORED;

/** Bands the score as it is shown (rounded), so a 79.6 displayed as "80" is also coloured Clean. */
export function cleanlinessBand(score: number | null | undefined): CleanlinessBand {
  if (score == null) return UNSCORED;
  const shown = Math.round(score);
  return CLEANLINESS_BANDS.find((band) => shown >= band.min) ?? CLEANLINESS_BANDS[CLEANLINESS_BANDS.length - 1];
}

export function bandColor(band: CleanlinessBand): string {
  return `var(--score-${band.key})`;
}

interface Scored {
  aiCleanlinessScore: number | null;
}

/** How many streets are in each band, cleanest first. Unscored streets only get a row when there are any. */
export function countByBand(streets: Scored[]): { band: CleanlinessBand; count: number }[] {
  const inBand = (band: CleanlinessBand) => streets.filter((s) => cleanlinessBand(s.aiCleanlinessScore).key === band.key).length;
  const unscored = inBand(UNSCORED);
  return [
    ...CLEANLINESS_BANDS.map((band) => ({ band, count: inBand(band) })),
    ...(unscored > 0 ? [{ band: UNSCORED, count: unscored }] : []),
  ];
}

/** Dirtiest first, so the streets that need a crew lead; unscored streets go last. */
export function byNeed(a: Scored, b: Scored): number {
  if (a.aiCleanlinessScore === null) return b.aiCleanlinessScore === null ? 0 : 1;
  if (b.aiCleanlinessScore === null) return -1;
  return a.aiCleanlinessScore - b.aiCleanlinessScore;
}

/** The scored streets that aren't clean, dirtiest first. */
export function dirtyStreets<T extends Scored>(streets: T[]): T[] {
  return streets.filter((s) => !["clean", UNSCORED.key].includes(cleanlinessBand(s.aiCleanlinessScore).key)).sort(byNeed);
}

/** The cleanest scored street, if any street has a score yet. */
export function cleanest<T extends Scored>(streets: T[]): T | undefined {
  let best: T | undefined;
  for (const s of streets) {
    if (s.aiCleanlinessScore === null) continue;
    if (!best || s.aiCleanlinessScore > (best.aiCleanlinessScore ?? -Infinity)) best = s;
  }
  return best;
}
