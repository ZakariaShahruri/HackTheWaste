import { Menu, X } from "lucide-react";
import { useState, type MouseEvent } from "react";
import { NavLink, useLocation, useNavigate } from "react-router";
import { useAuth } from "../context/auth";
import { ThemeToggle } from "./ThemeToggle";
import { Brand } from "./Brand";
import { Button } from "./Button";
import "./TopBar.css";

// Visitors who haven't picked a side yet get links to both; every other page is a student page.
const BEFORE_CHOOSING = ["/", "/login", "/signup"];

export function TopBar() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);

  // On small screens the links live in a drop-down; following one closes it.
  const closeOnLink = (e: MouseEvent) => {
    if ((e.target as HTMLElement).closest("a, button")) setOpen(false);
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
          {BEFORE_CHOOSING.includes(pathname) ? (
            <>
              <NavLink to="/pro">For city teams</NavLink>
              <NavLink to="/student">For students</NavLink>
              <NavLink to="/feed">Feed</NavLink>
              <NavLink to="/report">Report</NavLink>
            </>
          ) : (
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
