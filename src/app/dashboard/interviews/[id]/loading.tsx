/**
 * Interview detail report loading skeleton.
 */
export default function InterviewDetailLoading(): React.JSX.Element {
  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8 animate-pulse" aria-busy="true">
      {/* Header */}
      <div className="space-y-2">
        <div className="h-4 w-32 bg-white/5 rounded" />
        <div className="h-8 w-64 bg-white/5 rounded-lg" />
        <div className="h-4 w-48 bg-white/5 rounded" />
      </div>

      {/* Score cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-24 bg-white/[0.02] border border-white/5 rounded-xl" />
        ))}
      </div>

      {/* Summary block */}
      <div className="h-40 bg-white/[0.02] border border-white/5 rounded-xl" />

      {/* Transcript blocks */}
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-32 bg-white/[0.02] border border-white/5 rounded-xl" />
        ))}
      </div>

      <span className="sr-only">Loading interview report...</span>
    </div>
  )
}
