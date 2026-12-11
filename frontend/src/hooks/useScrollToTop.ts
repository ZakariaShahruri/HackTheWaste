import { useEffect } from "react";
import { useLocation, useNavigationType } from "react-router";

/** Starts each newly opened page at its top. Back and forward keep the browser's own scroll position. */
export function useScrollToTop() {
  const { pathname } = useLocation();
  const navigation = useNavigationType();

  useEffect(() => {
    if (navigation !== "POP") window.scrollTo(0, 0);
  }, [pathname, navigation]);
}
