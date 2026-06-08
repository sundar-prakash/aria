/**
 * Interview setup / preflight check loading skeleton.
 */
export default function SetupLoading(): React.JSX.Element {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4" aria-busy="true">
      <div className="w-full max-w-xl space-y-6 animate-pulse">
        <div className="h-6 w-48 bg-white/5 rounded-lg mx-auto" />
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-24 bg-white/[0.02] border border-white/5 rounded-xl" />
          ))}
        </div>
        <div className="h-12 bg-white/5 rounded-xl" />
      </div>
      <span className="sr-only">Loading interview setup...</span>
    </div>
  )
}
