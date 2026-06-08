'use client'

import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils/cn'
import { scoreToColor, scoreToLabel } from '@/lib/utils/formatting'

interface ATSScoreRingProps {
  score: number
  verdictMessage?: string
  className?: string
}

export default function ATSScoreRing({ score, verdictMessage, className }: ATSScoreRingProps): React.JSX.Element {
  const [offset, setOffset] = useState(282.74) // Starts empty (circumference of r=45)
  const colorClass = scoreToColor(score)
  const label = scoreToLabel(score)

  const strokeColor = 
    score >= 71 ? '#34d399' : // Emerald-400
    score >= 41 ? '#fbbf24' : // Amber-400
    '#f87171'                  // Red-400

  const badgeColorClass = 
    score >= 71 ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
    score >= 41 ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
    'bg-red-500/10 text-red-400 border-red-500/20'

  useEffect(() => {
    // Trigger animation after mounting
    const circumference = 2 * Math.PI * 45
    const targetOffset = circumference - (score / 100) * circumference
    const timer = setTimeout(() => {
      setOffset(targetOffset)
    }, 100)
    return () => clearTimeout(timer)
  }, [score])

  return (
    <div className={cn('flex flex-col sm:flex-row items-center gap-6 p-6 glass-card', className)}>
      <div 
        className="relative w-[120px] h-[120px] flex-shrink-0" 
        role="img" 
        aria-label={`ATS Compatibility Score: ${score} out of 100 (${label})`}
      >
        <svg width="120" height="120" className="-rotate-90">
          <circle 
            cx="60" 
            cy="60" 
            r="45" 
            fill="none" 
            stroke="hsl(220 15% 14%)" 
            strokeWidth="8" 
          />
          <circle
            cx="60"
            cy="60"
            r="45"
            fill="none"
            stroke={strokeColor}
            strokeWidth="8"
            strokeDasharray={282.74}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(0.4, 0, 0.2, 1)' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center select-none">
          <span className={cn('text-3xl font-bold tracking-tight', colorClass)}>{score}</span>
          <span className="text-[10px] uppercase tracking-wider text-muted-foreground">/ 100</span>
        </div>
      </div>

      <div className="text-center sm:text-left space-y-2">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2">
          <h3 className="text-lg font-bold text-foreground">ATS Compatibility</h3>
          <span className={cn('inline-flex items-center self-center sm:self-auto px-2.5 py-0.5 rounded-full text-xs font-semibold border', badgeColorClass)}>
            {label}
          </span>
        </div>
        {verdictMessage && (
          <p className="text-sm text-muted-foreground max-w-md leading-relaxed">
            {verdictMessage}
          </p>
        )}
      </div>
    </div>
  )
}
