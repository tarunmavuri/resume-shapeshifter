/**
 * Skeleton loading components for Phase 5 loading states.
 * All use the CSS `skeleton` shimmer class from globals.css.
 */

/** A single skeleton line block */
export function SkeletonLine({ w = "100%", h = "16px" }: { w?: string; h?: string }) {
  return (
    <div
      className="skeleton rounded-none bg-gray-200"
      style={{ width: w, height: h }}
      aria-hidden="true"
    />
  );
}

/** Skeleton for a ScoreCard */
export function ScoreCardSkeleton() {
  return (
    <div className="border border-gray-200 p-6 space-y-5" aria-busy="true" aria-label="Loading score">
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <SkeletonLine w="96px" h="12px" />
          <SkeletonLine w="64px" h="12px" />
        </div>
        <SkeletonLine w="64px" h="56px" />
      </div>
      <SkeletonLine w="100%" h="12px" />
      <div className="space-y-3">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="flex items-center gap-3">
            <SkeletonLine w="128px" h="12px" />
            <div className="flex-1"><SkeletonLine w="100%" h="8px" /></div>
            <SkeletonLine w="32px" h="12px" />
          </div>
        ))}
      </div>
      <SkeletonLine w="100%" h="12px" />
      <SkeletonLine w="75%" h="12px" />
    </div>
  );
}

/** Skeleton for a bullet change card */
export function BulletCardSkeleton() {
  return (
    <div className="border border-gray-200 p-4 space-y-3" aria-busy="true" aria-label="Loading bullet">
      <div className="flex justify-between">
        <SkeletonLine w="96px" h="12px" />
        <SkeletonLine w="64px" h="12px" />
      </div>
      <SkeletonLine w="100%" h="12px" />
      <SkeletonLine w="83%" h="12px" />
      <SkeletonLine w="100%" h="12px" />
      <SkeletonLine w="80%" h="12px" />
    </div>
  );
}

/** Skeleton for analysis page */
export function AnalysisPageSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <ScoreCardSkeleton />
        <ScoreCardSkeleton />
      </div>
      <div className="border border-gray-200 p-6 space-y-3">
        <SkeletonLine w="128px" h="16px" />
        {[1, 2, 3].map((i) => (
          <SkeletonLine key={i} w="100%" h="12px" />
        ))}
      </div>
    </div>
  );
}

