import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getServerUser } from '@/lib/supabase/server'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { ROUTES } from '@/constants/routes'
import { SetupPageClient } from './SetupPageClient'

export const metadata: Metadata = {
  title: 'Hardware Setup',
  robots: { index: false, follow: false },
}

interface PageProps {
  params: Promise<{ id: string }>
}

/**
 * Interview Preflight Setup page — SSR page validation, ensures interview exists before rendering check controls.
 */
export default async function InterviewSetupPage({ params }: PageProps): Promise<React.JSX.Element> {
  const user = await getServerUser()
  if (!user) {
    redirect(ROUTES.LOGIN)
  }

  const { id } = await params
  const supabase = await createSupabaseServerClient()

  const { data: interview, error } = await supabase
    .from('interviews')
    .select('*')
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (error || !interview) {
    redirect(ROUTES.INTERVIEWS)
  }

  return (
    <div className="min-h-screen bg-background flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <h1 className="text-3xl font-extrabold text-foreground tracking-tight">ARIA Preflight Check</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Let&apos;s check your audio, video, and screen sharing before starting your interview.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-xl">
        <SetupPageClient interviewId={id} targetRole={interview.target_role} />
      </div>
    </div>
  )
}
