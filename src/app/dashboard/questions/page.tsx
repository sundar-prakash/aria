import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getServerUser } from '@/lib/supabase/server'
import { QUESTION_BANK } from '@/constants/questions'
import { QuestionBrowserClient } from '@/components/interview/QuestionBrowserClient'
import { ROUTES } from '@/constants/routes'

export const metadata: Metadata = {
  title: 'Question Bank Practice | ARIA',
  robots: { index: false, follow: false },
}

/**
 * Question bank browser page for custom practice simulation runs.
 */
export default async function QuestionBankPage(): Promise<React.JSX.Element> {
  const user = await getServerUser()
  if (!user) {
    redirect(ROUTES.LOGIN)
  }

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Question Bank</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Browse popular technical, system design, and behavioral questions. Select 3 to 10 questions to launch a custom practice simulation run.
        </p>
      </div>

      <QuestionBrowserClient questions={QUESTION_BANK} />
    </div>
  )
}
