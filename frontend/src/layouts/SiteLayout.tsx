import { Suspense } from "react";
import { Outlet, useLocation } from "react-router";
import { PageSkeleton } from "../components/PageSkeleton";
import { ServerWakeNotice } from "../components/ServerWakeNotice";
import { TopBar } from "../components/TopBar";
import { WhatsAppFloatingButton } from "../components/WhatsAppFloatingButton";

// Landing and the report page have their own WhatsApp button; login and signup are forms.
const HIDE_FLOATING_WHATSAPP = ["/", "/report", "/login", "/signup"];

/** The landing page, the student pages and the account forms: a top bar and a footer. */
export function SiteLayout() {
  const { pathname } = useLocation();
  return (
    <div className="app-shell">
      <TopBar />
      {!HIDE_FLOATING_WHATSAPP.includes(pathname) && <WhatsAppFloatingButton />}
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
