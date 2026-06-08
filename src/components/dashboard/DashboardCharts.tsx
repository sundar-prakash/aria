'use client'

import React from 'react'
import dynamic from 'next/dynamic'

export const ScoreTrendLine = dynamic(
  () => import('@/components/dashboard/charts/ScoreTrendLine').then((mod) => mod.ScoreTrendLine),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-64 items-center justify-center text-sm text-muted-foreground border border-white/5 bg-white/[0.01] rounded-2xl animate-pulse">
        Loading score trend...
      </div>
    ),
  }
)

export const PerformanceRadar = dynamic(
  () => import('@/components/dashboard/charts/PerformanceRadar').then((mod) => mod.PerformanceRadar),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-64 items-center justify-center text-sm text-muted-foreground border border-white/5 bg-white/[0.01] rounded-2xl animate-pulse">
        Loading performance radar...
      </div>
    ),
  }
)

export const CategoryBarChart = dynamic(
  () => import('@/components/dashboard/charts/CategoryBarChart').then((mod) => mod.CategoryBarChart),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-64 items-center justify-center text-sm text-muted-foreground border border-white/5 bg-white/[0.01] rounded-2xl animate-pulse">
        Loading category data...
      </div>
    ),
  }
)

export const InterviewHeatmap = dynamic(
  () => import('@/components/dashboard/charts/InterviewHeatmap').then((mod) => mod.InterviewHeatmap),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-64 items-center justify-center text-sm text-muted-foreground border border-white/5 bg-white/[0.01] rounded-2xl animate-pulse">
        Loading activity map...
      </div>
    ),
  }
)
