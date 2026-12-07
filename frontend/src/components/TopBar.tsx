import { Menu, X } from "lucide-react";
import { useState, type MouseEvent } from "react";
import { NavLink, useLocation, useNavigate } from "react-router";
import { useAuth } from "../context/auth";
import { ThemeToggle } from "./ThemeToggle";
import mark from "../assets/brand/mark-72.webp?no-inline";
import markDark from "../assets/brand/mark-dark-72.webp?no-inline";
import { Button } from "./Button";
import "./TopBar.css";

type Mode = "landing" | "pro" | "student";

function modeFor(pathname: string): Mode {
  if (pathname.startsWith("/pro")) return "pro";
  if (["/", "/login", "/signup"].includes(pathname)) return "landing";
  return "student";
}

export function TopBar() {
  const { pathname } = useLocation();
  const mode = modeFor(pathname);
  const [open, setOpen] = useState(false);

  // On small screens the links live in a drop-down; following one closes it.
  const closeOnLink = (e: MouseEvent) => {
    if ((e.target as HTMLElement).closest("a, button")) setOpen(false);
  };

  return (
    <header className={`topbar${open ? " open" : ""}`}>
      <NavLink to="/" className="brand">
        <img className="brand-mark brand-mark-light" src={mark} width={36} height={36} alt="" />
        <img className="brand-mark brand-mark-dark" src={markDark} width={36} height={36} alt="" />
        <span>Leuven Go</span>
      </NavLink>

      <button
        type="button"
        className="menu-toggle"
        aria-expanded={open}
        aria-controls="topbar-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((o) => !o)}
      >
        {open ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />}
      </button>

      <div id="topbar-menu" className="topbar-menu" onClick={closeOnLink}>
        <nav className="nav" aria-label="Main">
          {mode === "landing" && (
            <>
              <NavLink to="/pro">For city teams</NavLink>
              <NavLink to="/student">For students</NavLink>
              <NavLink to="/feed">Feed</NavLink>
              <NavLink to="/report">Report</NavLink>
            </>
          )}
          {mode === "pro" && (
            <>
              <NavLink to="/pro" end>Overview</NavLink>
              <NavLink to="/pro/operations">Operations</NavLink>
              <NavLink to="/student" className="btn btn-secondary btn-sm">Student view</NavLink>
            </>
          )}
          {mode === "student" && (
            <>
              <NavLink to="/student" end>Map</NavLink>
              <NavLink to="/student/leaderboard">Clans</NavLink>
              <NavLink to="/market">Rewards</NavLink>
              <NavLink to="/feed">Feed</NavLink>
              <NavLink to="/report">Report</NavLink>
              <NavLink to="/pro" className="btn btn-secondary btn-sm">City view</NavLink>
            </>
          )}
        </nav>
        <ThemeToggle />
        <AuthArea />
      </div>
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
      <span className="topbar-user">
        {user.facultyShortCode ? `${user.facultyShortCode} · ` : ""}
        {user.email.split("@")[0]}
      </span>
      <span className="topbar-points">{user.points} pts</span>
      <Button variant="secondary" size="sm" onClick={() => void logout().then(() => navigate("/"))}>
        Log out
      </Button>
    </div>
  );
}
