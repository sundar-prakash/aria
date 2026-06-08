/**
 * Dashboard loading skeleton — matches the sidebar + content layout.
 */
export default function DashboardLoading(): React.JSX.Element {
  return (
    <div className="p-8 space-y-6 animate-pulse" aria-busy="true">
      {/* Title skeleton */}
      <div className="space-y-2">
        <div className="h-8 w-48 bg-white/5 rounded-lg" />
        <div className="h-4 w-72 bg-white/5 rounded-lg" />
      </div>

      {/* Stats cards skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-28 bg-white/[0.02] border border-white/5 rounded-xl" />
        ))}
      </div>

      {/* Content skeleton */}
      <div className="h-64 bg-white/[0.02] border border-white/5 rounded-xl" />

      <span className="sr-only">Loading dashboard...</span>
    </div>
  )
}
