'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils/cn'
import type { CheckStatus } from '@/types/resume-analysis'

interface AnalysisCheckItemProps {
  label: string
  status: CheckStatus
  value: string
  detail: string
  children?: React.ReactNode
}

const STATUS_CONFIG = {
  pass: {
    icon: '✓',
    iconClass: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    labelClass: 'text-emerald-400',
  },
  fail: {
    icon: '✕',
    iconClass: 'bg-red-500/20 text-red-400 border-red-500/30',
    labelClass: 'text-red-400',
  },
  warn: {
    icon: '!',
    iconClass: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    labelClass: 'text-amber-400',
  },
}

/**
 * A single analysis check row with expand/collapse detail.
 * Shows status icon, label, value, and expandable detail text.
 */
export default function AnalysisCheckItem({
  label,
  status,
  value,
  detail,
  children,
}: AnalysisCheckItemProps): React.JSX.Element {
  const [isExpanded, setIsExpanded] = useState(false)
  const config = STATUS_CONFIG[status]

  return (
    <div
      className={cn(
        'group rounded-xl border transition-all duration-200',
        'border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.04]',
      )}
    >
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center gap-3 p-4 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl"
        aria-expanded={isExpanded}
      >
        {/* Info icon */}
        <div className="w-6 h-6 rounded-full bg-white/5 border border-white/10 flex items-center justify-center flex-shrink-0 text-xs text-muted-foreground group-hover:bg-white/10 transition-colors">
          ?
        </div>

        {/* Label */}
        <span className="text-sm font-medium text-foreground flex-1">{label}</span>

        {/* Status icon */}
        <div
          className={cn(
            'w-6 h-6 rounded-full border flex items-center justify-center flex-shrink-0 text-xs font-bold',
            config.iconClass,
          )}
        >
          {config.icon}
        </div>

        {/* Expand chevron */}
        <svg
          className={cn(
            'w-4 h-4 text-muted-foreground transition-transform duration-200',
            isExpanded && 'rotate-180',
          )}
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={2}
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
        </svg>
      </button>

      {/* Expandable detail */}
      <div
        className={cn(
          'overflow-hidden transition-all duration-300',
          isExpanded ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0',
        )}
      >
        <div className="px-4 pb-4 space-y-2 border-t border-white/5 pt-3">
          <div className="flex items-center gap-2">
            <span className={cn('text-xs font-bold', config.labelClass)}>{config.icon}</span>
            <span className="text-sm font-semibold text-foreground">{value}</span>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">{detail}</p>
          {children}
        </div>
      </div>
    </div>
  )
}
