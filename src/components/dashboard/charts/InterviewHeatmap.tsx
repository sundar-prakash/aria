'use client'

import React from 'react'
import { cn } from '@/lib/utils/cn'

interface InterviewHeatmapProps {
  attempts: { date: string }[]
}

/**
 * Renders a calendar grid of interview activity over the past 4 weeks (28 days).
 */
export function InterviewHeatmap({ attempts }: InterviewHeatmapProps): React.JSX.Element {
  // Map attempts to date string counts
  const activityMap: Record<string, number> = {}
  attempts.forEach((a) => {
    // Expected date form: YYYY-MM-DD
    const dStr = a.date.split('T')[0]
    activityMap[dStr] = (activityMap[dStr] || 0) + 1
  })

  // Generate date array for the last 28 days
  const days = []
  const now = new Date()
  for (let i = 27; i >= 0; i--) {
    const d = new Date()
    d.setDate(now.getDate() - i)
    const dStr = d.toISOString().split('T')[0]
    days.push({
      dateStr: dStr,
      count: activityMap[dStr] || 0,
      dayName: d.toLocaleDateString('en-US', { weekday: 'short' }),
      dayNum: d.getDate(),
    })
  }

  return (
    <div className="glass-card p-6 flex flex-col justify-between">
      <div>
        <h3 className="text-sm font-semibold text-foreground mb-1">Activity Map</h3>
        <p className="text-xs text-muted-foreground mb-4">Interviews attempted over the last 28 days</p>
      </div>

      <div className="grid grid-cols-7 gap-2 max-w-sm mx-auto w-full">
        {days.map((day) => {
          const intensity =
            day.count >= 3
              ? 'bg-purple-500 border-purple-400'
              : day.count === 2
                ? 'bg-purple-600/70 border-purple-500/50'
                : day.count === 1
                  ? 'bg-primary/40 border-primary/30'
                  : 'bg-white/[0.02] border-white/5'

          return (
            <div
              key={day.dateStr}
              title={`${day.count} interview${day.count !== 1 ? 's' : ''} on ${day.dateStr}`}
              className={cn(
                'aspect-square rounded-lg border flex flex-col items-center justify-center text-[10px] font-medium transition-all hover:scale-105 select-none relative group/cell',
                intensity
              )}
            >
              <span className="text-foreground/80">{day.dayNum}</span>
              {day.count > 0 && (
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-cyan-400 border border-neutral-900" />
              )}
            </div>
          )
        })}
      </div>

      <div className="flex items-center gap-4 justify-center mt-5 text-[10px] text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-white/[0.02] border border-white/5 inline-block" /> 0 interviews
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-primary/40 border border-primary/30 inline-block" /> 1 interview
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-purple-500 border border-purple-400 inline-block" /> 2+ interviews
        </span>
      </div>
    </div>
  )
}
