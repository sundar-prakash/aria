'use client'

import dynamic from 'next/dynamic'
import type { Interview, InterviewQuestion } from '@/types/interview'
import SessionLoading from './loading'

const InterviewRoom = dynamic(
  () => import('@/components/interview/InterviewRoom').then((mod) => mod.InterviewRoom),
  {
    ssr: false,
    loading: () => <SessionLoading />,
  }
)

interface SessionPageClientProps {
  interviewId: string
  interview: Interview
  questions: InterviewQuestion[]
}

export function SessionPageClient({
  interviewId,
  interview,
  questions,
}: SessionPageClientProps): React.JSX.Element {
  return (
    <InterviewRoom
      interviewId={interviewId}
      initialInterview={interview}
      initialQuestions={questions}
    />
  )
}
