'use client'

import dynamic from 'next/dynamic'

const PreflightCheck = dynamic(
  () => import('@/components/interview/PreflightCheck').then((mod) => mod.PreflightCheck),
  {
    ssr: false,
    loading: () => (
      <div className="glass-card p-8 animate-pulse flex flex-col gap-4">
        <div className="h-6 w-1/3 bg-white/10 rounded-md" />
        <div className="h-24 bg-white/5 rounded-xl" />
        <div className="h-10 w-1/4 bg-white/10 rounded-xl self-end" />
      </div>
    ),
  }
)

interface SetupPageClientProps {
  interviewId: string
  targetRole: string
}

export function SetupPageClient({
  interviewId,
  targetRole,
}: SetupPageClientProps): React.JSX.Element {
  return <PreflightCheck interviewId={interviewId} targetRole={targetRole} />
}
