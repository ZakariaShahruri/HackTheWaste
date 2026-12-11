import { useEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router";

/** Starts each newly opened page at its top. Back and forward keep the browser's own scroll position. */
export function useScrollToTop() {
  const { pathname } = useLocation();
  const navigation = useNavigationType();
  const shown = useRef(pathname);

  useEffect(() => {
    // The navigation type also changes when only the query does, e.g. on selecting a hotspot.
    if (shown.current === pathname) return;
    shown.current = pathname;
    if (navigation !== "POP") window.scrollTo(0, 0);
  }, [pathname, navigation]);
}
