import type { Metadata } from 'next'
import Link from 'next/link'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { formatDuration } from '@/lib/utils/formatting'
import { cn } from '@/lib/utils/cn'

export const metadata: Metadata = {
  title: 'Shared Performance Report | ARIA',
  robots: { index: false, follow: false },
}

interface PageProps {
  params: Promise<{ id: string }>
}

/**
 * Public, read-only performance report page.
 */
export default async function PublicSharePage({ params }: PageProps): Promise<React.JSX.Element> {
  const { id } = await params
  const supabase = await createSupabaseServerClient()

  // 1. Fetch interview details (public policy enables this if is_shared is true)
  const { data: interview } = await supabase
    .from('interviews')
    .select('*')
    .eq('id', id)
    .eq('is_shared', true)
    .single()

  if (!interview) {
    return (
      <div className="min-h-screen bg-neutral-950 flex flex-col justify-center items-center p-8 text-center space-y-4">
        <div className="text-5xl" aria-hidden="true">🔒</div>
        <h1 className="text-xl font-bold text-white">Report Not Publicly Shared</h1>
        <p className="text-sm text-muted-foreground max-w-sm">
          This performance report has not been shared publicly by the candidate, or the link is invalid.
        </p>
        <Link
          href="/"
          className="px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-primary hover:bg-primary/95 transition-all"
        >
          Return Home
        </Link>
      </div>
    )
  }

  // 2. Fetch feedback and questions
  const { data: feedback } = await supabase
    .from('interview_feedback')
    .select('*')
    .eq('interview_id', id)
    .single()

  const { data: questions } = await supabase
    .from('interview_questions')
    .select('*')
    .eq('interview_id', id)
    .order('question_number', { ascending: true })

  const hasReport = !!feedback

  return (
    <div className="min-h-screen bg-neutral-950 text-foreground p-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-6">
          <div>
            <span className="text-xs font-bold text-primary tracking-wider uppercase">Public Performance Report</span>
            <h1 className="text-3xl font-bold text-white mt-1">{interview.target_role}</h1>
            <p className="text-xs text-muted-foreground mt-1 capitalize">
              {interview.interview_type} loop · {interview.difficulty} level ·{' '}
              {interview.duration_seconds ? formatDuration(interview.duration_seconds) : 'N/A'} duration
            </p>
          </div>
          <div className="flex-shrink-0 flex items-center gap-2">
            <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-semibold uppercase tracking-wider">
              Verified Candidate
            </span>
          </div>
        </div>

        {hasReport ? (
          <div className="space-y-8">
            {/* 1. Score Breakdown Dashboard Cards */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {[
                { label: 'Overall Score', val: feedback.overall_score, color: 'text-primary' },
                { label: 'Technical Ability', val: feedback.technical_score, color: 'text-blue-400' },
                { label: 'Communication', val: feedback.communication_score, color: 'text-teal-400' },
                { label: 'Problem Solving', val: feedback.problem_solving_score, color: 'text-violet-400' },
                { label: 'Confidence', val: feedback.confidence_score, color: 'text-pink-400' },
              ].map((score) => (
                <div key={score.label} className="glass-card p-4 text-center border border-white/5 bg-white/[0.01]">
                  <span className={cn('block text-3xl font-black', score.color)}>{score.val}%</span>
                  <span className="text-[10px] text-muted-foreground uppercase mt-1 block leading-tight">{score.label}</span>
                </div>
              ))}
            </div>

            {/* 2. Qualitative Summary & Recommendation */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Summary */}
              <div className="glass-card p-6 border border-white/5 md:col-span-2 space-y-3">
                <h2 className="text-lg font-bold text-white">Assessment Summary</h2>
                <p className="text-sm text-muted-foreground leading-relaxed italic">
                  &ldquo;{feedback.summary}&rdquo;
                </p>
              </div>

              {/* Recommendation card */}
              <div className="glass-card p-6 border border-white/5 flex flex-col justify-center items-center text-center space-y-3 bg-gradient-to-br from-purple-500/5 to-transparent">
                <span className="text-xs font-semibold text-muted-foreground uppercase">Hire Recommendation</span>
                <span
                  className={cn(
                    'text-2xl font-black capitalize',
                    feedback.hire_recommendation === 'yes'
                      ? 'text-emerald-400'
                      : feedback.hire_recommendation === 'no'
                        ? 'text-red-400'
                        : 'text-amber-400'
                  )}
                >
                  {feedback.hire_recommendation === 'yes' ? '💪 Strong Hire' : feedback.hire_recommendation === 'maybe' ? '🤷 Maybe' : '❌ No Hire'}
                </span>
              </div>
            </div>

            {/* 3. Strengths & Weaknesses */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Strengths */}
              <div className="glass-card p-6 border border-white/5 space-y-4">
                <h2 className="text-md font-bold text-emerald-400 flex items-center gap-1.5">
                  <span>🟢</span> Top Strengths
                </h2>
                <ul className="space-y-2.5 text-sm text-muted-foreground list-disc pl-4">
                  {(feedback.strengths as string[])?.map((str: string, i: number) => <li key={i}>{str}</li>) || (
                    <li>Demonstrated good baseline skills.</li>
                  )}
                </ul>
              </div>

              {/* Weaknesses / Improvements */}
              <div className="glass-card p-6 border border-white/5 space-y-4">
                <h2 className="text-md font-bold text-amber-400 flex items-center gap-1.5">
                  <span>🟠</span> Areas to Improve
                </h2>
                <ul className="space-y-2.5 text-sm text-muted-foreground list-disc pl-4">
                  {(feedback.weaknesses as string[])?.map((weak: string, i: number) => <li key={i}>{weak}</li>) || (
                    <li>No specific improvements highlighted.</li>
                  )}
                </ul>
              </div>
            </div>

            {/* 4. Actionable recommendations & resources */}
            {(feedback.areas_to_focus as unknown as Array<{ area: string; why: string; resources?: string[] }>) && (feedback.areas_to_focus as unknown as Array<{ area: string; why: string; resources?: string[] }>).length > 0 && (
              <div className="glass-card p-6 border border-white/5 space-y-4">
                <h2 className="text-md font-bold text-white">Focus Plan & Recommended Focus</h2>
                <div className="space-y-4 divide-y divide-white/5">
                  {(feedback.areas_to_focus as unknown as Array<{ area: string; why: string; resources?: string[] }>).map((item, idx: number) => (
                    <div key={idx} className="pt-4 first:pt-0 space-y-1.5">
                      <h3 className="text-sm font-bold text-foreground capitalize">{item.area}</h3>
                      <p className="text-xs text-muted-foreground leading-relaxed">{item.why}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 5. Detailed Question & Response Transcript */}
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-foreground">Loop QA Transcript</h2>
              <div className="space-y-4">
                {questions?.map((q) => (
                  <div key={q.id} className="glass-card p-6 border border-white/5 space-y-3">
                    <div className="flex justify-between items-center pb-2 border-b border-white/5">
                      <span className="text-xs font-bold text-muted-foreground">
                        Question {q.question_number} · <span className="capitalize">{q.question_type}</span>
                      </span>
                      {q.score !== null && (
                        <span className="text-xs font-bold px-2 py-0.5 rounded-lg bg-primary/10 border border-primary/20 text-primary">
                          Score: {q.score}/10
                        </span>
                      )}
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground uppercase text-[10px]">Question Asked</p>
                      <p className="text-sm text-white font-medium mt-0.5">{q.question_text}</p>
                    </div>
                    {q.answer_text && (
                      <div>
                        <p className="text-xs font-semibold text-muted-foreground uppercase text-[10px]">Spoken Answer</p>
                        <p className="text-sm text-foreground mt-0.5 italic leading-relaxed">&ldquo;{q.answer_text}&rdquo;</p>
                      </div>
                    )}
                    {q.ai_feedback && (
                      <div className="p-3 rounded-lg bg-white/[0.02] border border-white/5">
                        <p className="text-xs font-semibold text-muted-foreground uppercase text-[10px]">AI Feedback</p>
                        <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{q.ai_feedback}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="glass-card p-12 text-center border border-white/5 space-y-4">
            <div className="text-5xl" aria-hidden="true">⏳</div>
            <h2 className="text-lg font-semibold text-foreground">Report compilation pending</h2>
            <p className="text-sm text-muted-foreground max-w-sm mx-auto">
              This report has not been compiled or completed yet by the candidate.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
