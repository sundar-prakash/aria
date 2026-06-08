'use client'

/**
 * Root-level loading state — displayed during route transitions.
 * Uses ARIA-branded skeleton with subtle animation.
 */
export default function RootLoading(): React.JSX.Element {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center" aria-busy="true">
      <div className="flex flex-col items-center gap-4 animate-pulse">
        <span className="text-3xl font-bold gradient-text">ARIA</span>
        <div className="flex gap-1.5">
          <span className="w-2 h-2 rounded-full bg-primary/60 animate-bounce [animation-delay:0ms]" />
          <span className="w-2 h-2 rounded-full bg-primary/60 animate-bounce [animation-delay:150ms]" />
          <span className="w-2 h-2 rounded-full bg-primary/60 animate-bounce [animation-delay:300ms]" />
        </div>
        <span className="sr-only">Loading ARIA...</span>
      </div>
    </div>
  )
}
