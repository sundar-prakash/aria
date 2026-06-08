'use client'

import React, { useState } from 'react'
import { cn } from '@/lib/utils/cn'

interface ScoreTrendLineProps {
  data: { date: string; score: number }[]
}

/**
 * Renders a responsive, interactive SVG Line Chart showing score trends.
 */
export function ScoreTrendLine({ data }: ScoreTrendLineProps): React.JSX.Element {
  const [hoveredPoint, setHoveredPoint] = useState<{ x: number; y: number; score: number; date: string } | null>(null)

  if (!data || data.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-muted-foreground border border-white/5 bg-white/[0.01] rounded-2xl">
        No interview score data available yet.
      </div>
    )
  }

  // Width and Height of SVG viewBox
  const width = 600
  const height = 250
  const paddingLeft = 45
  const paddingRight = 20
  const paddingTop = 30
  const paddingBottom = 40

  const chartWidth = width - paddingLeft - paddingRight
  const chartHeight = height - paddingTop - paddingBottom

  // Math mappings
  const xCoords = data.map((_, i) =>
    data.length > 1
      ? paddingLeft + (i / (data.length - 1)) * chartWidth
      : paddingLeft + chartWidth / 2
  )

  const yCoords = data.map((d) => {
    const score = Math.max(0, Math.min(100, d.score))
    return paddingTop + chartHeight - (score / 100) * chartHeight
  })

  // Build Bezier curve path string
  let pathD = ''
  let areaD = ''

  if (data.length > 0) {
    pathD = `M ${xCoords[0]} ${yCoords[0]}`
    areaD = `M ${xCoords[0]} ${paddingTop + chartHeight} L ${xCoords[0]} ${yCoords[0]}`

    for (let i = 0; i < data.length - 1; i++) {
      const x1 = xCoords[i]
      const y1 = yCoords[i]
      const x2 = xCoords[i + 1]
      const y2 = yCoords[i + 1]

      // Control points for smooth curve
      const cpX1 = x1 + (x2 - x1) / 2
      const cpY1 = y1
      const cpX2 = x1 + (x2 - x1) / 2
      const cpY2 = y2

      pathD += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${x2} ${y2}`
      areaD += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${x2} ${y2}`
    }

    areaD += ` L ${xCoords[xCoords.length - 1]} ${paddingTop + chartHeight} Z`
  }

  return (
    <div className="glass-card p-6 flex flex-col relative group/chart">
      <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center justify-between">
        Score Trend History
        <span className="text-xs text-muted-foreground font-normal">Last {data.length} interviews</span>
      </h3>

      <div className="relative w-full">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible select-none">
          <defs>
            {/* Area Gradient */}
            <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-primary, #8b5cf6)" stopOpacity="0.25" />
              <stop offset="100%" stopColor="var(--color-primary, #8b5cf6)" stopOpacity="0.0" />
            </linearGradient>
            {/* Line Gradient */}
            <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#8b5cf6" />
              <stop offset="100%" stopColor="#06b6d4" />
            </linearGradient>
          </defs>

          {/* Grid lines */}
          {[0, 25, 50, 75, 100].map((level) => {
            const y = paddingTop + chartHeight - (level / 100) * chartHeight
            return (
              <g key={level} className="opacity-40">
                <line
                  x1={paddingLeft}
                  y1={y}
                  x2={width - paddingRight}
                  y2={y}
                  stroke="currentColor"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                  className="text-white/5"
                />
                <text
                  x={paddingLeft - 10}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="10"
                  className="fill-muted-foreground font-medium"
                >
                  {level}%
                </text>
              </g>
            )
          })}

          {/* Render Area */}
          {data.length > 0 && <path d={areaD} fill="url(#areaGrad)" />}

          {/* Render Line */}
          {data.length > 0 && (
            <path
              d={pathD}
              fill="none"
              stroke="url(#lineGrad)"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Render Data Dots & Interactive Areas */}
          {data.map((d, i) => (
            <g key={i}>
              {/* Highlight circle on hover */}
              {hoveredPoint?.date === d.date && (
                <circle
                  cx={xCoords[i]}
                  cy={yCoords[i]}
                  r="8"
                  className="fill-primary/20 stroke-primary/30"
                  strokeWidth="2"
                />
              )}

              {/* Core dot */}
              <circle
                cx={xCoords[i]}
                cy={yCoords[i]}
                r="4"
                className={cn(
                  'transition-all duration-200 cursor-pointer',
                  hoveredPoint?.date === d.date ? 'fill-cyan-400 scale-125' : 'fill-primary'
                )}
                onMouseEnter={(e) => {
                  const svgEl = e.currentTarget.ownerSVGElement
                  if (!svgEl) return
                  const rect = svgEl.getBoundingClientRect()
                  const percentX = (xCoords[i] / width) * rect.width
                  const percentY = (yCoords[i] / height) * rect.height
                  setHoveredPoint({
                    x: percentX,
                    y: percentY,
                    score: d.score,
                    date: d.date,
                  })
                }}
                onMouseLeave={() => setHoveredPoint(null)}
              />

              {/* Date Labels (x-axis) */}
              {(i === 0 || i === data.length - 1 || data.length < 6) && (
                <text
                  x={xCoords[i]}
                  y={paddingTop + chartHeight + 20}
                  textAnchor="middle"
                  fontSize="9.5"
                  className="fill-muted-foreground font-normal"
                >
                  {d.date}
                </text>
              )}
            </g>
          ))}
        </svg>

        {/* Floating HTML Tooltip */}
        {hoveredPoint && (
          <div
            className="absolute z-20 pointer-events-none p-2 rounded-lg bg-neutral-900/90 border border-white/10 shadow-xl text-[11px] text-foreground font-medium animate-in fade-in zoom-in-95 duration-100 flex flex-col gap-0.5"
            style={{
              left: hoveredPoint.x,
              top: hoveredPoint.y - 50,
              transform: 'translate(-50%, -50%)',
            }}
          >
            <span className="text-muted-foreground font-normal">{hoveredPoint.date}</span>
            <span className="text-sm font-bold text-cyan-400">Score: {hoveredPoint.score}%</span>
          </div>
        )}
      </div>
    </div>
  )
}
