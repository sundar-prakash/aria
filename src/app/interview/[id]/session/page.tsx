import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getServerUser } from '@/lib/supabase/server'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { ROUTES } from '@/constants/routes'
import { getInterviewById, getInterviewQuestions } from '@/lib/supabase/queries/interviews'
import { logger } from '@/lib/logger'
import { SessionPageClient } from './SessionPageClient'

export const metadata: Metadata = {
  title: 'Interview Loop',
  robots: { index: false, follow: false },
}

interface PageProps {
  params: Promise<{ id: string }>
}

/**
 * Active Interview Room page — SSR fetches configuration & pre-generated questions.
 */
export default async function InterviewSessionPage({ params }: PageProps): Promise<React.JSX.Element> {
  const user = await getServerUser()
  if (!user) {
    redirect(ROUTES.LOGIN)
  }

  const { id } = await params
  const supabase = await createSupabaseServerClient()

  // 1. Fetch interview details
  const interview = await getInterviewById(supabase, id, user.id)
  logger.info('Session page loaded', { interviewId: id, userId: user.id, found: !!interview })

  if (!interview) {
    logger.warn('Session page redirect: interview not found', { interviewId: id })
    redirect(ROUTES.INTERVIEWS)
  }

  // If completed, redirect to dashboard or show completed
  if (interview.status === 'completed') {
    logger.info('Session page redirect: interview completed', { interviewId: id })
    redirect(ROUTES.DASHBOARD)
  }

  // 2. Fetch questions
  const questions = await getInterviewQuestions(supabase, id, user.id)
  logger.info('Session page questions loaded', { interviewId: id, count: questions?.length })

  if (!questions || questions.length === 0) {
    logger.warn('Session page redirect: no questions found', { interviewId: id })
    redirect(ROUTES.INTERVIEWS)
  }

  return (
    <div className="min-h-screen bg-neutral-950 flex flex-col">
      <SessionPageClient
        interviewId={id}
        interview={interview}
        questions={questions}
      />
    </div>
  )
}
