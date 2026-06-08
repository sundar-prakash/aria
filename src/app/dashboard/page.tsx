import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getServerUser } from '@/lib/supabase/server'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { ROUTES } from '@/constants/routes'
import { formatRelativeTime } from '@/lib/utils/formatting'
import { getScoreTrendData, getRadarDimensionsData } from '@/lib/supabase/queries/analytics'
import { ScoreTrendLine, PerformanceRadar } from '@/components/dashboard/DashboardCharts'


export const metadata: Metadata = {
  title: 'Dashboard',
  robots: { index: false, follow: false },
}

/**
 * Dashboard home page — SSR with profile and recent interview data.
 */
export default async function DashboardPage(): Promise<React.JSX.Element> {
  const user = await getServerUser()
  if (!user) {
    redirect(ROUTES.LOGIN)
  }

  const supabase = await createSupabaseServerClient()

  const [
    { data: profile },
    { data: analytics },
    { data: recentInterviews },
    trendData,
    radarData,
  ] = await Promise.all([
    supabase.from('profiles').select('full_name, target_role, skills, gemini_api_key').eq('id', user.id).single(),
    supabase.from('user_analytics').select('*').eq('user_id', user.id).single(),
    supabase
      .from('interviews')
      .select('id, target_role, interview_type, status, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(5),
    getScoreTrendData(supabase, user.id),
    getRadarDimensionsData(supabase, user.id),
  ])

  const hasApiKey = !!profile?.gemini_api_key
  const firstName = profile?.full_name?.split(' ')[0] ?? 'there'

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">
          Welcome back, {firstName} 👋
        </h1>
        <p className="text-muted-foreground mt-1">
          {profile?.target_role ? `Preparing for ${profile.target_role}` : 'Ready to practice?'}
        </p>
      </div>

      {/* API key warning */}
      {!hasApiKey && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center gap-3"
        >
          <span className="text-amber-400" aria-hidden="true">⚠️</span>
          <div className="flex-1">
            <p className="text-sm font-medium text-amber-300">Gemini API key not set</p>
            <p className="text-xs text-amber-300/70 mt-0.5">Add your key in Settings to start interviews</p>
          </div>
          <Link
            href={ROUTES.SETTINGS}
            className="text-xs font-medium text-amber-400 hover:text-amber-300 transition-colors underline"
          >
            Add key →
          </Link>
        </div>
      )}

      {/* Stats cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" role="region" aria-label="Performance statistics">
        {[
          {
            label: 'Total Interviews',
            value: analytics?.total_interviews ?? 0,
            icon: '🎙️',
            color: 'from-purple-500/20 to-violet-500/20',
          },
          {
            label: 'Avg Score',
            value: analytics?.avg_overall_score ? `${analytics.avg_overall_score}%` : '–',
            icon: '📊',
            color: 'from-blue-500/20 to-cyan-500/20',
          },
          {
            label: 'Completed',
            value: analytics?.completed_interviews ?? 0,
            icon: '✅',
            color: 'from-emerald-500/20 to-green-500/20',
          },
          {
            label: 'Tokens Used',
            value: analytics?.total_tokens_used
              ? `${((analytics.total_tokens_used as number) / 1000).toFixed(1)}k`
              : '0',
            icon: '🧠',
            color: 'from-pink-500/20 to-rose-500/20',
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className={`glass-card p-5 bg-gradient-to-br ${stat.color}`}
          >
            <div className="text-2xl mb-3" aria-hidden="true">{stat.icon}</div>
            <p className="text-2xl font-bold text-foreground">{stat.value}</p>
            <p className="text-xs text-muted-foreground mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Visual Analytics */}
      {recentInterviews && recentInterviews.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6" role="region" aria-label="Performance charts">
          <ScoreTrendLine data={trendData} />
          <PerformanceRadar data={radarData} />
        </div>
      )}

      {/* Start interview CTA */}
      <div className="glass-card p-8 text-center bg-gradient-to-br from-purple-500/10 to-cyan-500/10 border border-purple-500/20">
        <h2 className="text-xl font-bold text-foreground mb-2">Ready for an interview?</h2>
        <p className="text-sm text-muted-foreground mb-6">
          ARIA will generate questions tailored to your profile and give you honest feedback.
        </p>
        <Link
          href={ROUTES.INTERVIEWS}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm text-white bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 transition-all shadow-lg shadow-purple-500/30"
          aria-label="Start a new interview"
        >
          🎙️ Start Interview
        </Link>
      </div>

      {/* Recent interviews */}
      {recentInterviews && recentInterviews.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-foreground">Recent Interviews</h2>
            <Link href={ROUTES.INTERVIEWS} className="text-sm text-primary hover:text-primary/80 transition-colors">
              View all →
            </Link>
          </div>
          <div className="glass-card overflow-hidden">
            <ul role="list" aria-label="Recent interviews">
              {recentInterviews.map((interview, idx) => (
                <li
                  key={interview.id}
                  className={idx < recentInterviews.length - 1 ? 'border-b border-white/5' : ''}
                >
                  <Link
                    href={ROUTES.INTERVIEW_DETAIL(interview.id)}
                    className="flex items-center gap-4 p-4 hover:bg-white/5 transition-all"
                  >
                    <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-lg flex-shrink-0" aria-hidden="true">
                      🎙️
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{interview.target_role}</p>
                      <p className="text-xs text-muted-foreground capitalize">
                        {interview.interview_type} · {formatRelativeTime(interview.created_at)}
                      </p>
                    </div>
                    <span
                      className={`text-xs px-2 py-1 rounded-full font-medium ${
                        interview.status === 'completed'
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : interview.status === 'in_progress'
                            ? 'bg-blue-500/20 text-blue-400'
                            : 'bg-white/10 text-muted-foreground'
                      }`}
                      aria-label={`Status: ${interview.status}`}
                    >
                      {interview.status.replace('_', ' ')}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Empty state */}
      {(!recentInterviews || recentInterviews.length === 0) && (
        <div className="glass-card p-12 text-center">
          <div className="text-5xl mb-4" aria-hidden="true">🎙️</div>
          <h2 className="text-lg font-semibold text-foreground mb-2">No interviews yet</h2>
          <p className="text-sm text-muted-foreground mb-6">
            Start your first practice interview to see your progress here.
          </p>
          <Link
            href={ROUTES.INTERVIEWS}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium text-white bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 transition-all"
          >
            Start first interview
          </Link>
        </div>
      )}
    </div>
  )
}
