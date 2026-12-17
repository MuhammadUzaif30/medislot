import { Skeleton } from '@site/components/ui/Skeleton.jsx';

export function ListSkeleton({ label }) {
  return (
    <div role="status" aria-label={label} className="rounded-card border border-sand-200">
      {Array.from({ length: 6 }, (_, i) => (
        <div
          key={i}
          className="flex h-18 items-center gap-4 border-b border-sand-200 px-5 last:border-0"
        >
          <Skeleton className="size-10 shrink-0 rounded-full" />
          <Skeleton className="h-4 w-40 rounded-full" />
          <Skeleton className="ml-auto h-4 w-24 rounded-full" />
        </div>
      ))}
    </div>
  );
}
