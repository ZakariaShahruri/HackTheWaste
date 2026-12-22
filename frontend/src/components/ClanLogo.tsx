import type { CSSProperties } from "react";
import { filled } from "../lib/colors";
import "./ClanLogo.css";

/** Logo URLs keyed by clan code. no-inline keeps them out of the JS bundle. */
const byCode = (files: Record<string, string>): Record<string, string> =>
  Object.fromEntries(Object.entries(files).map(([path, url]) => [path.slice(path.lastIndexOf("/") + 1, -".webp".length), url]));

const LOGOS = byCode(import.meta.glob("../assets/clans/*.webp", { eager: true, query: "?no-inline", import: "default" }));
// Small copies for the pills, lists and map, where a page can show all 21 logos at once.
const SMALL_LOGOS = byCode(import.meta.glob("../assets/clans/64/*.webp", { eager: true, query: "?no-inline", import: "default" }));

interface Props {
  code: string;
  /** The clan colour, used for the monogram when there is no logo; grey if it isn't known. */
  color?: string;
  size?: number;
}

/**
 * A clan's own logo, or its code on its colour when it has none. Decorative:
 * the clan's name or code is always shown next to it.
 */
export function ClanLogo({ code, color, size = 24 }: Props) {
  const logo = LOGOS[code];
  // A variable rather than a fixed width, so a layout can resize it per breakpoint.
  const sized = { "--logo-size": `${size}px` } as CSSProperties;
  if (logo) {
    return (
      <img
        className="clan-logo"
        src={logo}
        srcSet={`${SMALL_LOGOS[code]} 64w, ${logo} 128w`}
        sizes={`${size}px`}
        alt=""
        width={size}
        height={size}
        style={sized}
        loading="lazy"
        decoding="async"
      />
    );
  }
  return (
    <span className="clan-logo clan-monogram" aria-hidden style={color ? { ...sized, ...filled(color) } : sized}>
      {code}
    </span>
  );
}
