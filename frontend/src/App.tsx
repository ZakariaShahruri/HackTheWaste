import { lazy } from "react";
import { Navigate, Route, Routes } from "react-router";
import LandingPage from "./pages/LandingPage";
import { AuthProvider } from "./context/AuthContext";
import { ToastProvider } from "./context/ToastContext";
import { useScrollToTop } from "./hooks/useScrollToTop";
import { CityLayout } from "./layouts/CityLayout";
import { SiteLayout } from "./layouts/SiteLayout";

// Every page but the landing page loads on demand, so a first visit doesn't
// download Leaflet and the dashboards.
const ProfessionalDashboard = lazy(() => import("./pages/ProfessionalDashboard"));
const MapPage = lazy(() => import("./pages/MapPage"));
const StreetsPage = lazy(() => import("./pages/StreetsPage"));
const StudentDashboard = lazy(() => import("./pages/StudentDashboard"));
const MarketplacePage = lazy(() => import("./pages/MarketplacePage"));
const OperationsPage = lazy(() => import("./pages/OperationsPage"));
const LeaderboardPage = lazy(() => import("./pages/LeaderboardPage"));
const LoginPage = lazy(() => import("./pages/LoginPage"));
const SignupPage = lazy(() => import("./pages/SignupPage"));
const FeedPage = lazy(() => import("./pages/FeedPage"));
const ReportPage = lazy(() => import("./pages/ReportPage"));

export default function App() {
  useScrollToTop();

  return (
    <AuthProvider>
      <ToastProvider>
        <Routes>
          <Route element={<SiteLayout />}>
            <Route path="/" element={<LandingPage />} />
            <Route path="/student" element={<StudentDashboard />} />
            <Route path="/student/leaderboard" element={<LeaderboardPage />} />
            <Route path="/market" element={<MarketplacePage />} />
            <Route path="/feed" element={<FeedPage />} />
            <Route path="/report" element={<ReportPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
          </Route>
          <Route path="/pro" element={<CityLayout />}>
            <Route index element={<ProfessionalDashboard />} />
            <Route path="map" element={<MapPage />} />
            <Route path="streets" element={<StreetsPage />} />
            <Route path="operations" element={<OperationsPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </ToastProvider>
    </AuthProvider>
  );
}
