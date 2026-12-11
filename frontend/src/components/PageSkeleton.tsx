import { Skeleton } from "./States";

/** Shown while a page's code downloads. */
export function PageSkeleton() {
  return (
    <div className="container" aria-busy="true">
      <Skeleton count={4} />
    </div>
  );
}
