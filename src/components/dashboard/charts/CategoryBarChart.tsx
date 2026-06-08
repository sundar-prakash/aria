'use client'

import React from 'react'
import { cn } from '@/lib/utils/cn'

interface CategoryBarChartProps {
  data: { category: string; value: number; count: number }[]
}

/**
 * Renders a clean bar comparison representing average scores by interview type.
 */
export function CategoryBarChart({ data }: CategoryBarChartProps): React.JSX.Element {
  if (!data || data.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-muted-foreground border border-white/5 bg-white/[0.01] rounded-2xl">
        No interview category score data.
      </div>
    )
  }

  return (
    <div className="glass-card p-6 flex flex-col">
      <h3 className="text-sm font-semibold text-foreground mb-4">By Interview Type</h3>
      <div className="space-y-4 my-auto">
        {data.map((item) => {
          const score = item.value
          const colorClass =
            score >= 75
              ? 'bg-emerald-500'
              : score >= 50
                ? 'bg-amber-500'
                : 'bg-rose-500'

          return (
            <div key={item.category} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-foreground capitalize">
                  {item.category.replace('_', ' ')}
                  <span className="text-muted-foreground font-normal ml-1.5">
                    ({item.count} attempt{item.count > 1 ? 's' : ''})
                  </span>
                </span>
                <span className="font-bold text-foreground">{score}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-white/5 overflow-hidden">
                <div
                  className={cn('h-full rounded-full transition-all duration-500', colorClass)}
                  style={{ width: `${score}%` }}
                />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
