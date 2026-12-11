import type { CSSProperties } from "react";
import { filled } from "../lib/colors";
import "./ClanLogo.css";

// Every logo in assets/clans, keyed by clan code. no-inline keeps them out of the JS bundle.
const LOGOS: Record<string, string> = Object.fromEntries(
  Object.entries(
    import.meta.glob<string>("../assets/clans/*.webp", { eager: true, query: "?no-inline", import: "default" }),
  ).map(([path, url]) => [path.slice(path.lastIndexOf("/") + 1, -".webp".length), url]),
);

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
      <img className="clan-logo" src={logo} alt="" width={size} height={size} style={sized} loading="lazy" decoding="async" />
    );
  }
  return (
    <span className="clan-logo clan-monogram" aria-hidden style={color ? { ...sized, ...filled(color) } : sized}>
      {code}
    </span>
  );
}
