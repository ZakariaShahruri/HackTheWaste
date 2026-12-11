import { ClipboardList, GraduationCap, LayoutDashboard, Map, Menu, Signpost, X, type LucideIcon } from "lucide-react";
import { Suspense, useEffect, useRef, type MouseEvent } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router";
import { Brand } from "../components/Brand";
import { Button } from "../components/Button";
import { PageSkeleton } from "../components/PageSkeleton";
import { ServerWakeNotice } from "../components/ServerWakeNotice";
import { ThemeToggle } from "../components/ThemeToggle";
import { useAuth } from "../context/auth";
import "./CityLayout.css";

const PAGES: { to: string; label: string; icon: LucideIcon }[] = [
  { to: "/pro", label: "Overview", icon: LayoutDashboard },
  { to: "/pro/map", label: "Map", icon: Map },
  { to: "/pro/streets", label: "Streets", icon: Signpost },
  { to: "/pro/operations", label: "Work orders", icon: ClipboardList },
];

// Where CityLayout.css swaps the drawer for the sidebar.
const SIDEBAR_FITS = "(min-width: 1024px)";

/** The city team's pages: a fixed sidebar, or a top bar with the same menu in a drawer on smaller screens. */
export function CityLayout() {
  return (
    <div className="city-shell">
      <div className="city-sidebar">
        <Brand />
        <CityMenu />
      </div>
      <div className="city-content">
        <header className="city-topbar">
          <Brand />
          <MenuDrawer />
        </header>
        <ServerWakeNotice />
        <main>
          <Suspense fallback={<PageSkeleton />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}

function CityMenu() {
  return (
    <div className="city-menu">
      <nav aria-label="City team" className="city-nav">
        {PAGES.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} end className="city-link">
            <Icon size={18} aria-hidden />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="city-menu-foot">
        <Link to="/student" className="city-link">
          <GraduationCap size={18} aria-hidden />
          Student view
        </Link>
        <ThemeToggle />
        <Account />
      </div>
    </div>
  );
}

function Account() {
  const { user, logout } = useAuth();
  const location = useLocation();

  if (!user) {
    return (
      <Link to="/login" state={{ from: location }} className="btn btn-secondary btn-sm">
        Log in
      </Link>
    );
  }
  return (
    <div className="city-account">
      <div className="city-account-who">
        <strong title={user.email}>{user.email.split("@")[0]}</strong>
        <span className="muted">{user.role === "CREW" ? "City crew" : "Student account"}</span>
      </div>
      <Button variant="secondary" size="sm" onClick={() => void logout()}>
        Log out
      </Button>
    </div>
  );
}

function MenuDrawer() {
  const ref = useRef<HTMLDialogElement>(null);

  // A modal left open would keep the page inert behind it once the sidebar takes over.
  useEffect(() => {
    const wide = matchMedia(SIDEBAR_FITS);
    const close = () => ref.current?.close();
    wide.addEventListener("change", close);
    return () => wide.removeEventListener("change", close);
  }, []);

  // The drawer's content fills it, so a click on the dialog itself is a click on the backdrop.
  const closeOnLinkOrBackdrop = (e: MouseEvent<HTMLDialogElement>) => {
    if (e.target === e.currentTarget || (e.target as HTMLElement).closest("a")) e.currentTarget.close();
  };

  return (
    <>
      <button type="button" className="icon-btn" aria-label="Open menu" aria-haspopup="dialog" onClick={() => ref.current?.showModal()}>
        <Menu size={20} aria-hidden />
      </button>
      <dialog ref={ref} className="city-drawer" aria-label="Menu" onClick={closeOnLinkOrBackdrop}>
        <div className="city-drawer-body">
          <div className="spread city-drawer-head">
            <strong>Menu</strong>
            <button type="button" className="icon-btn" aria-label="Close menu" onClick={() => ref.current?.close()}>
              <X size={20} aria-hidden />
            </button>
          </div>
          <CityMenu />
        </div>
      </dialog>
    </>
  );
}
