import { Menu, X } from "lucide-react";
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { Link, NavLink, useNavigate } from "react-router";
import { useAuth } from "../context/auth";
import { flashChange, prefersReducedMotion } from "../lib/motion";
import { ThemeToggle } from "./ThemeToggle";
import { Brand } from "./Brand";
import { Button } from "./Button";
import { ClanLogo } from "./ClanLogo";
import { CountUp } from "./charts/CountUp";
import "./TopBar.css";

interface Props {
  pages: { to: string; label: string }[];
  /** Another link after the pages, e.g. to the other side of the app. */
  children?: ReactNode;
}

export function TopBar({ pages, children }: Props) {
  const [open, setOpen] = useState(false);

  // On small screens the links live in a drop-down; following one closes it.
  const closeOnLink = (e: MouseEvent) => {
    if ((e.target as HTMLElement).closest("a")) setOpen(false);
  };

  return (
    <header className={`topbar${open ? " open" : ""}`}>
      <Brand />

      <button
        type="button"
        className="icon-btn menu-toggle"
        aria-expanded={open}
        aria-controls="topbar-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((o) => !o)}
      >
        {open ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />}
      </button>

      <div id="topbar-menu" className="topbar-menu" onClick={closeOnLink}>
        <nav className="nav" aria-label="Main">
          {pages.map(({ to, label }) => (
            <NavLink key={to} to={to} end>{label}</NavLink>
          ))}
        </nav>
        {children}
        <ThemeToggle />
        <AuthArea />
      </div>

      <Points />
    </header>
  );
}

function AuthArea() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) {
    return (
      <div className="topbar-auth">
        <NavLink to="/login" className="btn btn-secondary btn-sm">Log in</NavLink>
        <NavLink to="/signup" className="btn btn-primary btn-sm">Sign up</NavLink>
      </div>
    );
  }

  return (
    <div className="topbar-auth">
      <span className="topbar-user" title={user.email}>{user.email.split("@")[0]}</span>
      <Button variant="secondary" size="sm" onClick={() => void logout().then(() => navigate("/"))}>
        Log out
      </Button>
    </div>
  );
}

/** The clan and balance of whoever is logged in. Stays in the bar when the rest folds into the menu. */
function Points() {
  const { user } = useAuth();
  const flash = useFlashOnChange(user?.points);
  if (!user) return null;
  return (
    <Link ref={flash} to="/market" className="topbar-points" title="Spend your points">
      {user.facultyShortCode && <ClanLogo code={user.facultyShortCode} size={24} />}
      <span>
        <CountUp value={user.points} fromZero={false} duration={600} /> pts
      </span>
    </Link>
  );
}

/** Flashes the element when the value changes after it first appears, e.g. points earned or spent. */
function useFlashOnChange(value: number | undefined) {
  const ref = useRef<HTMLAnchorElement>(null);
  const last = useRef(value);

  useEffect(() => {
    const changed = last.current !== undefined && value !== undefined && value !== last.current;
    last.current = value;
    if (changed && ref.current && !prefersReducedMotion()) flashChange(ref.current);
  }, [value]);

  return ref;
}
