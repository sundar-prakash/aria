import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { getServerUser } from '@/lib/supabase/server'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { getUserResumes } from '@/lib/supabase/queries/resumes'
import { ResumeCompareClient } from '@/components/resume/ResumeCompareClient'
import { ROUTES } from '@/constants/routes'

export const metadata: Metadata = {
  title: 'Compare Resumes | ARIA',
  robots: { index: false, follow: false },
}

/**
 * Resume version comparison page.
 */
export default async function ResumeComparePage(): Promise<React.JSX.Element> {
  const user = await getServerUser()
  if (!user) {
    redirect(ROUTES.LOGIN)
  }

  const supabase = await createSupabaseServerClient()
  const resumes = await getUserResumes(supabase, user.id)

  const { data: profile } = await supabase
    .from('profiles')
    .select('skills')
    .eq('id', user.id)
    .single()

  const profileSkills = (profile?.skills as string[]) ?? []

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            href={ROUTES.RESUME}
            className="text-xs font-semibold text-primary hover:text-primary-hover transition-colors"
          >
            ← Back to Resume Manager
          </Link>
          <h1 className="text-3xl font-bold text-foreground mt-2">Resume Comparison</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Compare two resume versions side-by-side to review ATS compatibility and keyword enhancements.
          </p>
        </div>
      </div>

      <ResumeCompareClient resumes={resumes} profileSkills={profileSkills} />
    </div>
  )
}
