export function ProductGridSkeleton({ count = 6 }) {
  return (
    <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="surface-card overflow-hidden rounded-[2rem] border border-white/10 p-0 shadow-soft"
        >
          <div className="skeleton-shimmer animate-shimmer h-56 w-full" />
          <div className="space-y-4 p-5">
            <div className="skeleton-shimmer animate-shimmer h-3 w-24 rounded-full" />
            <div className="skeleton-shimmer animate-shimmer h-7 w-3/4 rounded-full" />
            <div className="skeleton-shimmer animate-shimmer h-4 w-full rounded-full" />
            <div className="skeleton-shimmer animate-shimmer h-4 w-5/6 rounded-full" />
            <div className="skeleton-shimmer animate-shimmer h-11 rounded-2xl" />
          </div>
        </div>
      ))}
    </div>
  );
}
