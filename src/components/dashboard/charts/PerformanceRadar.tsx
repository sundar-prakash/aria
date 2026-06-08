'use client'

import React from 'react'

interface PerformanceRadarProps {
  data: { dimension: string; value: number }[]
}

/**
 * Renders an SVG Radar Chart showing skill dimension levels.
 */
export function PerformanceRadar({ data }: PerformanceRadarProps): React.JSX.Element {
  if (!data || data.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-muted-foreground border border-white/5 bg-white/[0.01] rounded-2xl">
        No performance dimensions data available.
      </div>
    )
  }

  // Width and height
  const size = 300
  const center = size / 2
  const maxRadius = 95

  // Map 4 dimensions (Technical, Communication, Confidence, Problem Solving) to angles
  // Angles: 0 (top), 90 (right), 180 (bottom), 270 (left) in standard polar terms (offset by -90 deg)
  const getCoordinates = (index: number, val: number) => {
    const angle = index * (Math.PI / 2) - Math.PI / 2
    const r = (val / 100) * maxRadius
    return {
      x: center + r * Math.cos(angle),
      y: center + r * Math.sin(angle),
    }
  }

  // Path for user stats
  const points = data.map((d, i) => getCoordinates(i, d.value))
  const polygonPath = points.map((p) => `${p.x},${p.y}`).join(' ')

  // Grid level paths (concentric circles/rectangles)
  const gridLevels = [25, 50, 75, 100]

  return (
    <div className="glass-card p-6 flex flex-col items-center">
      <h3 className="text-sm font-semibold text-foreground self-start mb-2">Performance Blueprint</h3>
      <div className="relative w-full flex justify-center">
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="overflow-visible select-none">
          {/* Concentric grid lines */}
          {gridLevels.map((lvl) => {
            const levelPoints = data.map((_, i) => getCoordinates(i, lvl))
            const pathStr = levelPoints.map((p) => `${p.x},${p.y}`).join(' ')
            return (
              <polygon
                key={lvl}
                points={pathStr}
                fill="none"
                stroke="currentColor"
                className="text-white/5"
                strokeWidth="1"
              />
            )
          })}

          {/* Axis lines from center to corner */}
          {data.map((_, i) => {
            const end = getCoordinates(i, 100)
            return (
              <line
                key={i}
                x1={center}
                y1={center}
                x2={end.x}
                y2={end.y}
                stroke="currentColor"
                className="text-white/5"
                strokeWidth="1"
              />
            )
          })}

          {/* User Score Shape */}
          <polygon
            points={polygonPath}
            className="fill-primary/20 stroke-primary"
            strokeWidth="2"
          />

          {/* User Score Vertex Dots */}
          {points.map((p, i) => (
            <circle
              key={i}
              cx={p.x}
              cy={p.y}
              r="4"
              className="fill-cyan-400 stroke-neutral-900"
              strokeWidth="1.5"
            />
          ))}

          {/* Dimension Labels */}
          {data.map((d, i) => {
            const labelPos = getCoordinates(i, 115)
            // Adjust offsets based on position
            let anchor: 'start' | 'middle' | 'end' | 'inherit' = 'middle'
            let offsetY = 4

            if (i === 1) anchor = 'start' // Right
            if (i === 3) anchor = 'end' // Left
            if (i === 0) offsetY = -2 // Top
            if (i === 2) offsetY = 12 // Bottom

            return (
              <g key={i}>
                <text
                  x={labelPos.x}
                  y={labelPos.y + offsetY}
                  textAnchor={anchor}
                  fontSize="10"
                  className="fill-foreground font-semibold"
                >
                  {d.dimension}
                </text>
                <text
                  x={labelPos.x}
                  y={labelPos.y + offsetY + 11}
                  textAnchor={anchor}
                  fontSize="9.5"
                  className="fill-cyan-400 font-bold"
                >
                  {d.value}%
                </text>
              </g>
            )
          })}
        </svg>
      </div>
    </div>
  )
}
