/**
 * Interview list loading skeleton.
 */
export default function InterviewsLoading(): React.JSX.Element {
  return (
    <div className="p-8 space-y-6 animate-pulse" aria-busy="true">
      <div className="flex justify-between items-center">
        <div className="h-8 w-44 bg-white/5 rounded-lg" />
        <div className="h-10 w-36 bg-white/5 rounded-xl" />
      </div>
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-20 bg-white/[0.02] border border-white/5 rounded-xl" />
        ))}
      </div>
      <span className="sr-only">Loading interviews...</span>
    </div>
  )
}
