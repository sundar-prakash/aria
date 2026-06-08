import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import AnalyticsPage from './page'

// Mock server auth and supabase helpers
vi.mock('@/lib/supabase/server', () => ({
  getServerUser: vi.fn(),
  createSupabaseServerClient: vi.fn(),
}))

// Mock analytics query helpers
vi.mock('@/lib/supabase/queries/analytics', () => ({
  getUserAnalyticsOverview: vi.fn(),
  getScoreTrendData: vi.fn(),
  getRadarDimensionsData: vi.fn(),
  getCategoryScoresData: vi.fn(),
  getActivityHeatmapData: vi.fn(),
}))

import { getServerUser, createSupabaseServerClient } from '@/lib/supabase/server'
import {
  getUserAnalyticsOverview,
  getScoreTrendData,
  getRadarDimensionsData,
  getCategoryScoresData,
  getActivityHeatmapData,
} from '@/lib/supabase/queries/analytics'

describe('Analytics Page SSR Component', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should redirect to login if user is unauthorized', async () => {
    vi.mocked(getServerUser).mockResolvedValueOnce(null)
    
    // In Next.js, redirect throws an error that Next.js catches
    // We expect page execution to redirect or throw redirect error
    let redirected = false
    try {
      await AnalyticsPage()
    } catch (err: any) {
      if (err.message?.includes('NEXT_REDIRECT') || err.digest?.includes('NEXT_REDIRECT')) {
        redirected = true
      }
    }
    expect(redirected).toBe(true)
  })

  it('should render stats cards, SVG charts, qualitative insights, and feedback lists', async () => {
    vi.mocked(getServerUser).mockResolvedValueOnce({ id: 'test-user-id' } as any)

    // Mock analytics results
    vi.mocked(getUserAnalyticsOverview).mockResolvedValueOnce({
      user_id: 'test-user-id',
      total_interviews: 5,
      completed_interviews: 4,
      avg_overall_score: 82,
      avg_technical_score: 85,
      avg_communication_score: 79,
      avg_confidence_score: 80,
      total_tokens_used: 12500,
      last_interview_at: new Date().toISOString(),
    })

    vi.mocked(getScoreTrendData).mockResolvedValueOnce([
      { date: 'Jun 1', score: 75 },
      { date: 'Jun 7', score: 85 },
    ])

    vi.mocked(getRadarDimensionsData).mockResolvedValueOnce([
      { dimension: 'Technical', value: 85 },
      { dimension: 'Communication', value: 79 },
      { dimension: 'Confidence', value: 80 },
      { dimension: 'Problem Solving', value: 84 },
    ])

    vi.mocked(getCategoryScoresData).mockResolvedValueOnce([
      { category: 'technical', value: 85, count: 2 },
      { category: 'behavioral', value: 79, count: 2 },
    ])

    vi.mocked(getActivityHeatmapData).mockResolvedValueOnce([
      { date: '2026-06-01T12:00:00Z' },
      { date: '2026-06-07T12:00:00Z' },
    ])

    // Mock Supabase select for qualitative feedback
    const selectMock = vi.fn().mockResolvedValue({
      data: [
        {
          strengths: ['Strong React state management understanding', 'Clear coding articulation'],
          weaknesses: ['Needs structured API designs', 'Slightly hesitant on system design tradeoffs'],
          areas_to_focus: [
            { area: 'System Design', resources: ['Grokking System Design'] },
          ],
          interviews: { target_role: 'Frontend Engineer', created_at: '2026-06-07T12:00:00Z' },
        },
      ],
      error: null,
    })

    const mockSupabase = {
      from: vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            order: vi.fn().mockReturnValue({
              limit: selectMock,
            }),
          }),
        }),
      }),
    }

    vi.mocked(createSupabaseServerClient).mockResolvedValueOnce(mockSupabase as any)

    const Page = await AnalyticsPage()
    render(Page)

    // Verify Title & Stats cards are rendered
    expect(screen.getByText('Analytics Deep Dive')).toBeInTheDocument()
    expect(screen.getByText('Completed Loop')).toBeInTheDocument()
    expect(screen.getByText('Average Score')).toBeInTheDocument()
    expect(screen.getByText('Overall Growth')).toBeInTheDocument()
    expect(screen.getByText('7-Day Attempts')).toBeInTheDocument()

    // Verify stats value growth
    expect(screen.getByText('+10%')).toBeInTheDocument() // Overall growth (85 - 75 = 10)

    // Verify SVG Charts exist
    expect(await screen.findByText('Score Trend History')).toBeInTheDocument()
    expect(await screen.findByText('Performance Blueprint')).toBeInTheDocument()
    expect(await screen.findByText('By Interview Type')).toBeInTheDocument()
    expect(await screen.findByText('Activity Map')).toBeInTheDocument()

    // Verify AI insights
    expect(screen.getByText('AI Recognized Strengths')).toBeInTheDocument()
    expect(screen.getByText('Strong React state management understanding')).toBeInTheDocument()
    expect(screen.getByText('AI Critical Areas to Improve')).toBeInTheDocument()
    expect(screen.getByText('Needs structured API designs')).toBeInTheDocument()
    expect(screen.getByText('System Design')).toBeInTheDocument()
  })

  it('should render empty state when user has zero completed interviews', async () => {
    vi.mocked(getServerUser).mockResolvedValueOnce({ id: 'test-user-id' } as any)

    vi.mocked(getUserAnalyticsOverview).mockResolvedValueOnce({
      user_id: 'test-user-id',
      total_interviews: 0,
      completed_interviews: 0,
      avg_overall_score: 0,
      avg_technical_score: 0,
      avg_communication_score: 0,
      avg_confidence_score: 0,
      total_tokens_used: 0,
      last_interview_at: null,
    })

    vi.mocked(getScoreTrendData).mockResolvedValueOnce([])
    vi.mocked(getRadarDimensionsData).mockResolvedValueOnce([])
    vi.mocked(getCategoryScoresData).mockResolvedValueOnce([])
    vi.mocked(getActivityHeatmapData).mockResolvedValueOnce([])

    const mockSupabase = {
      from: vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            order: vi.fn().mockReturnValue({
              limit: vi.fn().mockResolvedValue({ data: [], error: null }),
            }),
          }),
        }),
      }),
    }
    vi.mocked(createSupabaseServerClient).mockResolvedValueOnce(mockSupabase as any)

    const Page = await AnalyticsPage()
    render(Page)

    expect(screen.getByText('No analytics data yet')).toBeInTheDocument()
    expect(screen.getByText('Start First Interview')).toBeInTheDocument()
  })
})
