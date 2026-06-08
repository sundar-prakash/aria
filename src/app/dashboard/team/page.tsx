import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { getServerUser } from '@/lib/supabase/server'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { TeamPortalClient } from '@/components/team/TeamPortalClient'
import { ROUTES } from '@/constants/routes'

export const metadata: Metadata = {
  title: 'Recruiter Team Portal | ARIA',
  robots: { index: false, follow: false },
}

/**
 * Recruiter candidate tracking workspace page.
 */
export default async function TeamPortalPage(): Promise<React.JSX.Element> {
  const user = await getServerUser()
  if (!user) {
    redirect(ROUTES.LOGIN)
  }

  const supabase = await createSupabaseServerClient()
  const { data: profile } = await supabase
    .from('profiles')
    .select('tier')
    .eq('id', user.id)
    .single()

  const tier = profile?.tier ?? 'free'

  if (tier !== 'pro') {
    return (
      <div className="p-8 max-w-5xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Recruiter Team Portal</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Track candidates, monitor live anti-cheat violations, and view shared performance metrics.
          </p>
        </div>

        <div className="glass-card p-12 text-center border border-white/5 bg-gradient-to-br from-primary/5 to-transparent space-y-6 rounded-2xl">
          <div className="text-5xl" aria-hidden="true">🔒</div>
          <div className="space-y-2">
            <h2 className="text-xl font-bold text-white">Recruiter Portal Features Locked</h2>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              Accessing monitored candidate share dashboards, live anti-cheat monitors, and team reporting requires an active Recruiter Plan.
            </p>
          </div>
          <Link
            href="/dashboard/billing"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-primary hover:bg-primary/95 transition-all shadow-md shadow-primary/25"
          >
            Upgrade to Recruiter Team Plan
          </Link>
        </div>
      </div>
    )
  }

  // Fetch candidate shares tracked by the recruiter
  const { data: shares } = await supabase
    .from('candidate_shares')
    .select(`
      id,
      candidate_name,
      created_at,
      interview_id,
      interviews (
        target_role,
        interview_type,
        difficulty,
        interview_feedback (
          overall_score,
          hire_recommendation
        )
      )
    `)
    .eq('recruiter_id', user.id)
    .order('created_at', { ascending: false })

  interface CandidateShareRow {
    id: string
    candidate_name: string
    created_at: string
    interview_id: string
    interviews: {
      target_role: string
      interview_type: string
      difficulty: string
      interview_feedback: {
        overall_score: number | null
        hire_recommendation: string | null
      }[] | { overall_score: number | null; hire_recommendation: string | null } | null
    } | null
  }

  const formattedShares = (shares as CandidateShareRow[] ?? []).map((s) => {
    // Normalize nested array/object schema types from Supabase joins
    const feedbackObj = Array.isArray(s.interviews?.interview_feedback)
      ? s.interviews?.interview_feedback[0]
      : s.interviews?.interview_feedback

    return {
      id: s.id,
      candidate_name: s.candidate_name,
      created_at: s.created_at,
      interview_id: s.interview_id,
      overall_score: feedbackObj?.overall_score ?? null,
      hire_recommendation: feedbackObj?.hire_recommendation ?? null,
      interviews: s.interviews
        ? {
            target_role: s.interviews.target_role,
            interview_type: s.interviews.interview_type,
            difficulty: s.interviews.difficulty,
          }
        : null,
    }
  })

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Recruiter Team Portal</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Monitor candidates, request new practices, and audit detailed evaluation report metrics.
        </p>
      </div>

      <TeamPortalClient initialShares={formattedShares} />
    </div>
  )
}
