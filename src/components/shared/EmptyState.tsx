import type { ReactNode } from 'react'
import { cn } from '@/lib/utils/cn'

interface EmptyStateProps {
  /** Emoji or icon to display */
  icon?: string
  /** Title text */
  title: string
  /** Description text */
  description?: string
  /** Optional action button */
  action?: ReactNode
  /** Additional CSS classes */
  className?: string
}

/**
 * Reusable empty state component for when no data is available.
 * Use for lists, tables, and dashboards with no content.
 */
export function EmptyState({
  icon = '📭',
  title,
  description,
  action,
  className,
}: EmptyStateProps): React.JSX.Element {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center py-16 px-8 text-center',
        className,
      )}
    >
      <div className="text-5xl mb-4" aria-hidden="true">
        {icon}
      </div>
      <h3 className="text-lg font-semibold text-foreground mb-1">{title}</h3>
      {description && (
        <p className="text-sm text-muted-foreground max-w-sm mb-6">{description}</p>
      )}
      {action}
    </div>
  )
}
