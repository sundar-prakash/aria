/**
 * Interview session loading skeleton.
 */
export default function SessionLoading(): React.JSX.Element {
  return (
    <div className="min-h-screen bg-neutral-950 flex items-center justify-center" aria-busy="true">
      <div className="flex flex-col items-center gap-4 animate-pulse">
        <span className="text-2xl font-bold gradient-text">ARIA</span>
        <p className="text-sm text-muted-foreground">Preparing interview session...</p>
        <div className="flex gap-1.5">
          <span className="w-2 h-2 rounded-full bg-primary/60 animate-bounce [animation-delay:0ms]" />
          <span className="w-2 h-2 rounded-full bg-primary/60 animate-bounce [animation-delay:150ms]" />
          <span className="w-2 h-2 rounded-full bg-primary/60 animate-bounce [animation-delay:300ms]" />
        </div>
        <span className="sr-only">Loading interview session...</span>
      </div>
    </div>
  )
}
