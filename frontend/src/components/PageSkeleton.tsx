import { Skeleton } from "./States";
import "./PageSkeleton.css";

/** Shown while a page's code downloads. */
export function PageSkeleton() {
  return (
    <div className="container page-skeleton" aria-busy="true">
      <Skeleton count={4} />
    </div>
  );
}
