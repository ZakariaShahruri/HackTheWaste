import { Suspense } from "react";
import { Outlet } from "react-router";
import { PageSkeleton } from "../components/PageSkeleton";
import { ServerWakeNotice } from "../components/ServerWakeNotice";
import { TopBar } from "../components/TopBar";

const PAGES = [
  { to: "/pro", label: "For city teams" },
  { to: "/student", label: "For students" },
  { to: "/feed", label: "Feed" },
  { to: "/report", label: "Report" },
];

/** The landing page and the account forms, for visitors who haven't picked a side yet. */
export function SiteLayout() {
  return (
    <div className="app-shell">
      <TopBar pages={PAGES} />
      <ServerWakeNotice />
      <main>
        <Suspense fallback={<PageSkeleton />}>
          <Outlet />
        </Suspense>
      </main>
      <footer className="app-footer">© 2026 ReCode</footer>
    </div>
  );
}
