'use client'

import Link from 'next/link'
import { ROUTES } from '@/constants/routes'

/**
 * Dashboard error boundary.
 */
export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}): React.JSX.Element {
  return (
    <div className="flex-1 flex items-center justify-center p-8">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="text-5xl" aria-hidden="true">😵</div>
        <h1 className="text-xl font-bold text-foreground">Dashboard Error</h1>
        <p className="text-sm text-muted-foreground">
          Something went wrong loading the dashboard. Please try again.
        </p>
        {error.digest && (
          <p className="text-xs text-muted-foreground/60 font-mono">
            Error ID: {error.digest}
          </p>
        )}
        <div className="flex items-center justify-center gap-4">
          <button
            onClick={reset}
            className="px-5 py-2 rounded-xl text-sm font-semibold bg-primary text-white hover:bg-primary/90 transition-all"
          >
            Retry
          </button>
          <Link
            href={ROUTES.DASHBOARD}
            className="px-5 py-2 rounded-xl text-sm font-semibold bg-white/5 border border-white/10 text-foreground hover:bg-white/10 transition-all"
          >
            Dashboard Home
          </Link>
        </div>
      </div>
    </div>
  )
}
