import 'server-only'

import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@/types/supabase'
import { DatabaseError } from '@/lib/errors'

export interface UserAnalyticsOverview {
  user_id: string
  total_interviews: number
  completed_interviews: number
  avg_overall_score: number
  avg_technical_score: number
  avg_communication_score: number
  avg_confidence_score: number
  avg_problem_solving_score?: number
  total_tokens_used: number
  last_interview_at: string | null
}

export interface ScoreTrendItem {
  date: string
  score: number
}

export interface RadarDimension {
  dimension: string
  value: number
}

export interface CategoryScoreItem {
  category: string
  value: number
  count: number
}

/**
 * Fetches general pre-computed user analytics summary.
 */
export async function getUserAnalyticsOverview(
  supabase: SupabaseClient<Database>,
  userId: string
): Promise<UserAnalyticsOverview | null> {
  const { data, error } = await supabase
    .from('user_analytics')
    .select('*')
    .eq('user_id', userId)
    .single()

  if (error && error.code !== 'PGRST116') {
    throw new DatabaseError(error.message, { cause: error })
  }

  // Fallback if no view rows exist yet
  if (!data) {
    return {
      user_id: userId,
      total_interviews: 0,
      completed_interviews: 0,
      avg_overall_score: 0,
      avg_technical_score: 0,
      avg_communication_score: 0,
      avg_confidence_score: 0,
      avg_problem_solving_score: 0,
      total_tokens_used: 0,
      last_interview_at: null,
    }
  }

  return data as unknown as UserAnalyticsOverview
}

/**
 * Fetches the score trend data (last 10 completed interviews, sorted chronologically).
 */
export async function getScoreTrendData(
  supabase: SupabaseClient<Database>,
  userId: string
): Promise<ScoreTrendItem[]> {
  const { data, error } = await supabase
    .from('interviews')
    .select('created_at, interview_feedback(overall_score)')
    .eq('user_id', userId)
    .eq('status', 'completed')
    .order('created_at', { ascending: false })
    .limit(10)

  if (error) {
    throw new DatabaseError(error.message, { cause: error })
  }

  if (!data) return []

  // Map and reverse to have chronological order (oldest to newest)
  const items = data
    .filter((item) => item.interview_feedback)
    .map((item) => {
      const fb = item.interview_feedback as unknown as { overall_score: number }
      const date = new Date(item.created_at).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      })
      return {
        date,
        score: fb.overall_score || 0,
        rawDate: item.created_at,
      }
    })

  // Sort by rawDate ascending
  items.sort((a, b) => new Date(a.rawDate).getTime() - new Date(b.rawDate).getTime())

  return items.map(({ date, score }) => ({ date, score }))
}

/**
 * Fetches averages for user's score dimensions across all completed interviews.
 */
export async function getRadarDimensionsData(
  supabase: SupabaseClient<Database>,
  userId: string
): Promise<RadarDimension[]> {
  const { data, error } = await supabase
    .from('interview_feedback')
    .select('technical_score, communication_score, confidence_score, problem_solving_score')
    .eq('user_id', userId)

  if (error) {
    throw new DatabaseError(error.message, { cause: error })
  }

  const dimensions = [
    { dimension: 'Technical', key: 'technical_score', sum: 0, count: 0 },
    { dimension: 'Communication', key: 'communication_score', sum: 0, count: 0 },
    { dimension: 'Confidence', key: 'confidence_score', sum: 0, count: 0 },
    { dimension: 'Problem Solving', key: 'problem_solving_score', sum: 0, count: 0 },
  ]

  if (!data || data.length === 0) {
    return dimensions.map((d) => ({ dimension: d.dimension, value: 0 }))
  }

  data.forEach((row) => {
    dimensions.forEach((d) => {
      const val = row[d.key as keyof typeof row] as number | null
      if (val !== null) {
        d.sum += val
        d.count += 1
      }
    })
  })

  return dimensions.map((d) => ({
    dimension: d.dimension,
    value: d.count > 0 ? Math.round(d.sum / d.count) : 0,
  }))
}

/**
 * Fetches breakdown of completed interviews by type (Technical, Behavior, HR, etc.)
 */
export async function getCategoryScoresData(
  supabase: SupabaseClient<Database>,
  userId: string
): Promise<CategoryScoreItem[]> {
  const { data, error } = await supabase
    .from('interviews')
    .select('interview_type, interview_feedback(overall_score)')
    .eq('user_id', userId)
    .eq('status', 'completed')

  if (error) {
    throw new DatabaseError(error.message, { cause: error })
  }

  if (!data || data.length === 0) return []

  const categoriesMap: Record<string, { sum: 0; count: 0 }> = {}

  data.forEach((row) => {
    const type = row.interview_type
    const fb = row.interview_feedback as unknown as { overall_score: number } | null
    if (fb && fb.overall_score !== null) {
      if (!categoriesMap[type]) {
        categoriesMap[type] = { sum: 0, count: 0 }
      }
      categoriesMap[type].sum += fb.overall_score as 0
      categoriesMap[type].count += 1
    }
  })

  return Object.entries(categoriesMap).map(([category, stats]) => ({
    category,
    value: Math.round(stats.sum / stats.count),
    count: stats.count,
  }))
}

/**
 * Fetches list of all interview attempts to map on PWA activity calendar.
 */
export async function getActivityHeatmapData(
  supabase: SupabaseClient<Database>,
  userId: string
): Promise<{ date: string }[]> {
  const cutoff = new Date()
  cutoff.setDate(cutoff.getDate() - 30) // fetch 30 days back just in case

  const { data, error } = await supabase
    .from('interviews')
    .select('created_at')
    .eq('user_id', userId)
    .gte('created_at', cutoff.toISOString())

  if (error) {
    throw new DatabaseError(error.message, { cause: error })
  }

  return (data ?? []).map((item) => ({ date: item.created_at }))
}
