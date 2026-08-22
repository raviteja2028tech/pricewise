export function ProductCardSkeleton() {
  return (
    <div className="card overflow-hidden">
      <div className="skeleton" style={{ aspectRatio: '1', borderRadius: '12px 12px 0 0' }} />
      <div className="p-4 flex flex-col gap-3">
        <div className="skeleton h-3 w-16 rounded" />
        <div className="skeleton h-4 w-full rounded" />
        <div className="skeleton h-3 w-3/4 rounded" />
        <div className="skeleton h-5 w-24 rounded" />
        <div className="flex gap-1">
          <div className="skeleton h-4 w-14 rounded" />
          <div className="skeleton h-4 w-14 rounded" />
        </div>
      </div>
    </div>
  );
}

export function SkeletonGrid({ count = 8 }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function SkeletonText({ width = 'full', height = 4 }) {
  return <div className={`skeleton h-${height} w-${width} rounded`} />;
}
