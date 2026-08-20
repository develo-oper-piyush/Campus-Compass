import { cn } from "@/lib/utils";

export default function SkeletonCard({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex flex-col rounded-2xl border border-border/60 bg-card p-5 shadow-sm",
        className
      )}
    >
      {/* Logo + Name skeleton */}
      <div className="flex items-start gap-3 mb-3">
        <div className="h-14 w-14 shrink-0 rounded-xl skeleton-shimmer" />
        <div className="flex-1 space-y-2">
          <div className="h-4 w-3/4 rounded skeleton-shimmer" />
          <div className="h-3 w-1/2 rounded skeleton-shimmer" />
        </div>
      </div>

      {/* Badge skeleton */}
      <div className="mb-3">
        <div className="h-5 w-20 rounded-full skeleton-shimmer" />
      </div>

      {/* Bottom row */}
      <div className="flex items-end justify-between pt-2 border-t border-border/40 mt-auto">
        <div className="h-4 w-28 rounded skeleton-shimmer" />
        <div className="h-4 w-24 rounded skeleton-shimmer" />
      </div>
    </div>
  );
}
