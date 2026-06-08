import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getServerUser } from '@/lib/supabase/server'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { ROUTES } from '@/constants/routes'
import { getUserProfile } from '@/lib/supabase/queries/profiles'
import { getUserInterviews } from '@/lib/supabase/queries/interviews'
import { getUserResumes } from '@/lib/supabase/queries/resumes'
import InterviewListClient from '@/components/interview/InterviewListClient'

export const metadata: Metadata = {
  title: 'Interviews',
  robots: { index: false, follow: false },
}

/**
 * Dashboard Interviews Page — SSR data fetch for user profile, resumes, and interview sessions history.
 */
export default async function InterviewsPage(): Promise<React.JSX.Element> {
  const user = await getServerUser()
  if (!user) {
    redirect(ROUTES.LOGIN)
  }

  const supabase = await createSupabaseServerClient()

  // Fetch data using helper queries
  const [profile, interviews, resumes] = await Promise.all([
    getUserProfile(supabase, user.id),
    getUserInterviews(supabase, user.id),
    getUserResumes(supabase, user.id),
  ])

  const hasApiKey = !!profile?.gemini_api_key
  const defaultTargetRole = profile?.target_role || ''

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Mock Interviews</h1>
        <p className="text-muted-foreground mt-1">
          Configure a role-specific simulation and practice verbal responses with ARIA.
        </p>
      </div>

      <InterviewListClient
        initialInterviews={interviews || []}
        resumes={resumes || []}
        defaultTargetRole={defaultTargetRole}
        hasApiKey={hasApiKey}
      />
    </div>
  )
}
