import { Camera, Gift, Images, Map, Trophy } from "lucide-react";
import { Suspense } from "react";
import { Link, Outlet, useLocation } from "react-router";
import { AppFooter } from "../components/AppFooter";
import { PageSkeleton } from "../components/PageSkeleton";
import { ServerWakeNotice } from "../components/ServerWakeNotice";
import { TabBar, type Tab } from "../components/TabBar";
import { TopBar } from "../components/TopBar";
import { WhatsAppFloatingButton } from "../components/WhatsAppFloatingButton";
import "./StudentLayout.css";

const PAGES: Tab[] = [
  { to: "/student", label: "Map", icon: Map },
  { to: "/student/leaderboard", label: "Clans", icon: Trophy },
  { to: "/report", label: "Report", icon: Camera, emphasis: true },
  { to: "/feed", label: "Feed", icon: Images },
  { to: "/market", label: "Rewards", icon: Gift },
];

/** The student pages: links in the top bar, or in a tab bar within thumb's reach on smaller screens. */
export function StudentLayout() {
  const { pathname } = useLocation();
  return (
    <div className="app-shell student-shell">
      <TopBar pages={PAGES}>
        <Link to="/pro" className="btn btn-secondary btn-sm">City view</Link>
      </TopBar>
      <main>
        <Suspense fallback={<PageSkeleton />}>
          <Outlet />
        </Suspense>
      </main>
      <AppFooter />
      {/* The report page has its own WhatsApp button. */}
      {pathname !== "/report" && <WhatsAppFloatingButton />}
      <TabBar tabs={PAGES} />
      <ServerWakeNotice />
    </div>
  );
}
