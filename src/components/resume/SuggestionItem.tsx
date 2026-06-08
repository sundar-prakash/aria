import React from 'react'
import { cn } from '@/lib/utils/cn'
import type { ATSSuggestion } from '@/types/resume'

interface SuggestionItemProps {
  suggestion: ATSSuggestion
}

const TYPE_COLORS: Record<string, string> = {
  add: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  remove: 'bg-red-500/10 text-red-400 border-red-500/20',
  improve: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  rewrite: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
}

/**
 * Renders a single ATS suggestion item.
 */
export function SuggestionItem({ suggestion }: SuggestionItemProps): React.JSX.Element {
  return (
    <li className="flex items-start gap-3 p-4 rounded-xl border border-white/5 bg-white/[0.02] hover:bg-white/[0.04] transition-all">
      <div className="flex flex-col gap-1.5 flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className={cn('text-[10px] px-2 py-0.5 rounded-full font-bold border capitalize', TYPE_COLORS[suggestion.type] || 'bg-white/10 text-muted-foreground')}>
            {suggestion.type}
          </span>
          <span className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">
            {suggestion.section}
          </span>
        </div>
        <p className="text-sm text-foreground leading-relaxed">{suggestion.message}</p>
        {suggestion.example && (
          <div className="text-xs text-muted-foreground bg-black/20 p-2.5 rounded-lg border border-white/5 font-mono select-all overflow-x-auto">
            {suggestion.example}
          </div>
        )}
      </div>
    </li>
  )
}
