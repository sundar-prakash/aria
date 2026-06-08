import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getServerUser } from '@/lib/supabase/server'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { ROUTES } from '@/constants/routes'
import { formatRelativeTime } from '@/lib/utils/formatting'
import {
  getUserAnalyticsOverview,
  getScoreTrendData,
  getRadarDimensionsData,
  getCategoryScoresData,
  getActivityHeatmapData,
} from '@/lib/supabase/queries/analytics'
import { ScoreTrendLine, PerformanceRadar, CategoryBarChart, InterviewHeatmap } from '@/components/dashboard/DashboardCharts'


export const metadata: Metadata = {
  title: 'Analytics Deep Dive',
  robots: { index: false, follow: false },
}

/**
 * Analytics deep dive page — SSR data aggregation and visual insights.
 */
export default async function AnalyticsPage(): Promise<React.JSX.Element> {
  const user = await getServerUser()
  if (!user) {
    redirect(ROUTES.LOGIN)
  }

  const supabase = await createSupabaseServerClient()

  // Parallel data fetch
  const [
    analytics,
    trendData,
    radarData,
    categoryData,
    attempts,
    { data: feedbackList },
  ] = await Promise.all([
    getUserAnalyticsOverview(supabase, user.id),
    getScoreTrendData(supabase, user.id),
    getRadarDimensionsData(supabase, user.id),
    getCategoryScoresData(supabase, user.id),
    getActivityHeatmapData(supabase, user.id),
    supabase
      .from('interview_feedback')
      .select('strengths, weaknesses, areas_to_focus, interviews(target_role, created_at)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(3),
  ])

  // Compute stats metrics
  const totalCompleted = analytics?.completed_interviews ?? 0
  const avgScore = analytics?.avg_overall_score ?? 0

  // Improvement calculation
  const improvement =
    trendData.length > 1
      ? trendData[trendData.length - 1].score - trendData[0].score
      : 0

  // Streak/Activity (attempts in last 7 days)
  const oneWeekAgo = new Date()
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7)
  const activeLast7Days = attempts.filter(
    (a) => new Date(a.date).getTime() >= oneWeekAgo.getTime()
  ).length

  // Flatten and extract recent qualitative feedback
  const recentStrengths: string[] = []
  const recentWeaknesses: string[] = []
  const recentFocus: { area: string; resources: string[] }[] = []

  feedbackList?.forEach((fb) => {
    if (Array.isArray(fb.strengths)) {
      recentStrengths.push(...(fb.strengths as string[]))
    }
    if (Array.isArray(fb.weaknesses)) {
      recentWeaknesses.push(...(fb.weaknesses as string[]))
    }
    if (Array.isArray(fb.areas_to_focus)) {
      recentFocus.push(...(fb.areas_to_focus as unknown as { area: string; resources: string[] }[]))
    }
  })

  // Unique elements capped at 5
  const uniqueStrengths = Array.from(new Set(recentStrengths)).slice(0, 5)
  const uniqueWeaknesses = Array.from(new Set(recentWeaknesses)).slice(0, 5)
  const uniqueFocus = Array.from(
    new Map(recentFocus.map((item) => [item.area, item])).values()
  ).slice(0, 4)

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Analytics Deep Dive</h1>
        <p className="text-muted-foreground mt-1">
          Detailed metrics, performance trends, and AI-driven coaching insights.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" role="region" aria-label="Key Performance Indicators">
        <div className="glass-card p-5 bg-gradient-to-br from-purple-500/10 to-violet-500/10 border-purple-500/20">
          <p className="text-xs text-muted-foreground uppercase font-semibold tracking-wider">Completed Loop</p>
          <p className="text-3xl font-bold text-foreground mt-2">{totalCompleted}</p>
          <p className="text-xs text-muted-foreground mt-1">Total fully processed sessions</p>
        </div>

        <div className="glass-card p-5 bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border-cyan-500/20">
          <p className="text-xs text-muted-foreground uppercase font-semibold tracking-wider">Average Score</p>
          <p className="text-3xl font-bold text-foreground mt-2">{avgScore}%</p>
          <p className="text-xs text-muted-foreground mt-1">Overall grading mean</p>
        </div>

        <div className="glass-card p-5 bg-gradient-to-br from-emerald-500/10 to-green-500/10 border-emerald-500/20">
          <p className="text-xs text-muted-foreground uppercase font-semibold tracking-wider">Overall Growth</p>
          <p className="text-3xl font-bold text-emerald-400 mt-2">
            {improvement >= 0 ? `+${improvement}` : improvement}%
          </p>
          <p className="text-xs text-muted-foreground mt-1">Latest vs first score difference</p>
        </div>

        <div className="glass-card p-5 bg-gradient-to-br from-pink-500/10 to-rose-500/10 border-rose-500/20">
          <p className="text-xs text-muted-foreground uppercase font-semibold tracking-wider">7-Day Attempts</p>
          <p className="text-3xl font-bold text-foreground mt-2">{activeLast7Days}</p>
          <p className="text-xs text-muted-foreground mt-1">Interviews taken this week</p>
        </div>
      </div>

      {/* Main Charts Row */}
      {totalCompleted > 0 ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <ScoreTrendLine data={trendData} />
            <PerformanceRadar data={radarData} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <CategoryBarChart data={categoryData} />
            <InterviewHeatmap attempts={attempts} />
          </div>

          {/* Qualitative Insights Row */}
          {(uniqueStrengths.length > 0 || uniqueWeaknesses.length > 0) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Strengths Card */}
              {uniqueStrengths.length > 0 && (
                <div className="glass-card p-6 border-emerald-500/20 bg-emerald-500/[0.01]">
                  <h3 className="text-sm font-semibold text-emerald-400 mb-4 flex items-center gap-2">
                    <span>🌟</span> AI Recognized Strengths
                  </h3>
                  <ul className="space-y-3" role="list">
                    {uniqueStrengths.map((strength, idx) => (
                      <li key={idx} className="flex gap-2.5 items-start text-xs text-foreground/90">
                        <span className="text-emerald-500 flex-shrink-0" aria-hidden="true">✓</span>
                        <span>{strength}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Weaknesses Card */}
              {uniqueWeaknesses.length > 0 && (
                <div className="glass-card p-6 border-rose-500/20 bg-rose-500/[0.01]">
                  <h3 className="text-sm font-semibold text-rose-400 mb-4 flex items-center gap-2">
                    <span>⚠️</span> AI Critical Areas to Improve
                  </h3>
                  <ul className="space-y-3" role="list">
                    {uniqueWeaknesses.map((weakness, idx) => (
                      <li key={idx} className="flex gap-2.5 items-start text-xs text-foreground/90">
                        <span className="text-rose-500 flex-shrink-0" aria-hidden="true">•</span>
                        <span>{weakness}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Recommended Resources */}
          {uniqueFocus.length > 0 && (
            <div className="glass-card p-6">
              <h3 className="text-sm font-semibold text-foreground mb-4">Recommended Areas of Focus</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {uniqueFocus.map((focus, idx) => (
                  <div key={idx} className="p-4 rounded-xl border border-white/5 bg-white/[0.02] space-y-2 flex flex-col justify-between">
                    <div>
                      <p className="text-xs font-bold text-cyan-400 uppercase tracking-wide truncate">{focus.area}</p>
                      <p className="text-2xs text-muted-foreground mt-1">Recommended study guide</p>
                    </div>
                    {Array.isArray(focus.resources) && focus.resources.length > 0 && (
                      <div className="pt-2 flex flex-wrap gap-1">
                        {focus.resources.map((res, rIdx) => (
                          <span
                            key={rIdx}
                            className="text-[10px] px-2 py-0.5 rounded bg-primary/20 text-primary border border-primary/20"
                          >
                            {res}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="glass-card p-12 text-center flex flex-col items-center max-w-md mx-auto">
          <div className="text-5xl mb-4" aria-hidden="true">📈</div>
          <h2 className="text-lg font-semibold text-foreground mb-2">No analytics data yet</h2>
          <p className="text-sm text-muted-foreground mb-6">
            Complete your first mock interview loop with ARIA to generate score histories, radar models, and custom study plans.
          </p>
          <Link
            href={ROUTES.INTERVIEWS}
            className="px-6 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 transition-all shadow-lg shadow-purple-500/20"
          >
            Start First Interview
          </Link>
        </div>
      )}
    </div>
  )
}
