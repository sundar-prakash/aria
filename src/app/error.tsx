'use client'

import Link from 'next/link'

/**
 * Root-level error boundary — catches unhandled errors across the app.
 */
export default function RootError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}): React.JSX.Element {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="text-6xl" aria-hidden="true">⚠️</div>
        <h1 className="text-2xl font-bold text-foreground">Something went wrong</h1>
        <p className="text-sm text-muted-foreground leading-relaxed">
          An unexpected error occurred. Please try again or return to the home page.
        </p>
        {error.digest && (
          <p className="text-xs text-muted-foreground/60 font-mono">
            Error ID: {error.digest}
          </p>
        )}
        <div className="flex items-center justify-center gap-4">
          <button
            onClick={reset}
            className="px-6 py-2.5 rounded-xl text-sm font-semibold bg-primary text-white hover:bg-primary/90 transition-all"
          >
            Try Again
          </button>
          <Link
            href="/"
            className="px-6 py-2.5 rounded-xl text-sm font-semibold bg-white/5 border border-white/10 text-foreground hover:bg-white/10 transition-all"
          >
            Go Home
          </Link>
        </div>
      </div>
    </div>
  )
}
