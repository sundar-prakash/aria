import type { Metadata } from 'next'
import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { getServerUser } from '@/lib/supabase/server'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { getUserResumes } from '@/lib/supabase/queries/resumes'
import ResumePageClient from '@/components/resume/ResumePageClient'
import { SkeletonCard } from '@/components/shared/SkeletonCard'
import { ROUTES } from '@/constants/routes'

export const metadata: Metadata = {
  title: 'Resume',
  robots: { index: false, follow: false },
}

/**
 * Resume management page — SSR data fetch, client component for uploads.
 */
export default async function ResumePage(): Promise<React.JSX.Element> {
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
    <div className="p-8 max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Resume Manager</h1>
        <p className="text-muted-foreground mt-1">
          Upload your resume to get ATS analysis and personalized interview questions.
        </p>
      </div>

      <Suspense fallback={<SkeletonCard />}>
        <ResumePageClient 
          initialResumes={resumes} 
          userId={user.id} 
          profileSkills={profileSkills} 
        />
      </Suspense>
    </div>
  )
}
