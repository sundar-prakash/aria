import { cn } from '@/lib/utils/cn'

interface SkeletonCardProps {
  className?: string
  lines?: number
}

/**
 * Generic skeleton loader card that matches common content layouts.
 *
 * @param className - Additional CSS classes
 * @param lines - Number of skeleton lines to show (default: 3)
 */
export function SkeletonCard({ className, lines = 3 }: SkeletonCardProps): React.JSX.Element {
  return (
    <div
      className={cn('glass-card p-6 animate-pulse', className)}
      aria-busy="true"
      aria-label="Loading content"
      role="status"
    >
      <div className="h-4 bg-white/10 rounded-full w-1/3 mb-4" />
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className="h-3 bg-white/10 rounded-full mb-2"
          style={{ width: `${100 - i * 15}%` }}
        />
      ))}
    </div>
  )
}
