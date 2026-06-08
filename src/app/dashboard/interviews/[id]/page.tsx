import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { getServerUser } from '@/lib/supabase/server'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { ROUTES } from '@/constants/routes'
import { formatDuration } from '@/lib/utils/formatting'
import { cn } from '@/lib/utils/cn'
import {
  getInterviewById,
  getInterviewFeedback,
  getInterviewQuestions,
  getAntiCheatEvents,
} from '@/lib/supabase/queries/interviews'

import { ShareButton } from '@/components/interview/ShareButton'

export const metadata: Metadata = {
  title: 'Interview Performance Report',
  robots: { index: false, follow: false },
}

interface PageProps {
  params: Promise<{ id: string }>
}

function getFriendlyEventName(type: string): string {
  switch (type) {
    case 'tab_switch':
      return 'Tab switch (Focus lost)'
    case 'fullscreen_exit':
      return 'Fullscreen exited'
    case 'copy_paste':
      return 'Clipboard activity (Copy/Paste)'
    case 'screenshot':
      return 'Screenshot taken'
    case 'dual_display':
      return 'Dual screen display'
    case 'face_not_detected':
      return 'Face not detected'
    case 'multiple_faces':
      return 'Multiple faces detected'
    default:
      return type.replace('_', ' ')
  }
}

export default async function InterviewDetailPage({ params }: PageProps): Promise<React.JSX.Element> {
  const user = await getServerUser()
  if (!user) {
    redirect(ROUTES.LOGIN)
  }

  const { id } = await params
  const supabase = await createSupabaseServerClient()

  // Fetch data using helper queries
  const [interview, feedback, questions, antiCheatEvents] = await Promise.all([
    getInterviewById(supabase, id, user.id),
    getInterviewFeedback(supabase, id, user.id),
    getInterviewQuestions(supabase, id, user.id),
    getAntiCheatEvents(supabase, id, user.id),
  ])

  if (!interview) {
    redirect(ROUTES.INTERVIEWS)
  }

  const hasReport = !!feedback

  // Generate a signed URL for playback if recording path is present
  let signedRecordingUrl: string | null = null
  if (interview.recording_path) {
    const { data: signedData, error: signedError } = await supabase.storage
      .from('recordings')
      .createSignedUrl(interview.recording_path, 3600)

    if (!signedError && signedData) {
      signedRecordingUrl = signedData.signedUrl
    }
  }

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8">
      {/* Header / Back navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            href={ROUTES.INTERVIEWS}
            className="text-xs font-semibold text-primary hover:text-primary-hover transition-colors flex items-center gap-1.5"
          >
            ← Back to Simulations
          </Link>
          <h1 className="text-3xl font-bold text-foreground mt-2">{interview.target_role}</h1>
          <p className="text-xs text-muted-foreground mt-1 capitalize">
            {interview.interview_type} loop · {interview.difficulty} level ·{' '}
            {interview.duration_seconds ? formatDuration(interview.duration_seconds) : 'N/A'} duration
          </p>
        </div>
        <div className="flex-shrink-0">
          <span
            className={cn(
              'text-xs px-2.5 py-1 rounded-full font-bold uppercase tracking-wider',
              interview.status === 'completed'
                ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'
                : 'bg-amber-500/10 border border-amber-500/20 text-amber-400'
            )}
          >
            {interview.status.replace('_', ' ')}
          </span>
        </div>
      </div>

      {hasReport ? (
        <div className="space-y-8">
          {/* Public Sharing Control */}
          <ShareButton interviewId={interview.id} initialIsShared={interview.is_shared || false} />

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
              <h2 className="text-lg font-bold text-white">ARIA Qualitative Assessment</h2>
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

          {/* Video Playback Section */}
          {signedRecordingUrl && (
            <div className="glass-card p-6 border border-white/5 space-y-4">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <span>📹</span> Interview Session Recording
              </h2>
              <div className="aspect-video w-full rounded-xl overflow-hidden bg-black border border-white/10 shadow-inner">
                <video
                  src={signedRecordingUrl}
                  controls
                  className="w-full h-full object-contain focus:outline-none"
                  preload="metadata"
                >
                  Your browser does not support the video tag.
                </video>
              </div>
            </div>
          )}

          {/* Anti-Cheat Proctoring Logs */}
          {antiCheatEvents && antiCheatEvents.length > 0 && (
            <div className="glass-card p-6 border border-red-500/20 bg-red-500/[0.01] space-y-4 rounded-xl">
              <h2 className="text-md font-bold text-red-400 flex items-center gap-2">
                <span>🚨</span> Proctoring & Anti-Cheat Log ({antiCheatEvents.length} events)
              </h2>
              <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
                {antiCheatEvents.map((evt) => (
                  <div
                    key={evt.id}
                    className={cn(
                      'p-3 rounded-lg border text-xs flex justify-between items-start gap-4 transition-all duration-200',
                      evt.severity === 'critical'
                        ? 'bg-red-950/20 border-red-900/30 text-red-200'
                        : 'bg-amber-950/15 border-amber-900/30 text-amber-200',
                    )}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold uppercase tracking-wider text-[9px] px-1.5 py-0.5 rounded bg-black/30">
                          {getFriendlyEventName(evt.event_type)}
                        </span>
                        {evt.question_number && (
                          <span className="text-[10px] text-muted-foreground">
                            Question {evt.question_number}
                          </span>
                        )}
                      </div>
                      <p className="font-medium text-xs mt-1">
                        {evt.severity === 'critical'
                          ? 'A critical proctoring violation was recorded. Live transcription was paused until candidate resumed.'
                          : 'A warning event was flagged in the session room.'}
                      </p>
                    </div>
                    <span className="text-[10px] text-muted-foreground/80 font-mono whitespace-nowrap">
                      {new Date(evt.created_at).toLocaleTimeString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 3. Strengths & Weaknesses */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Strengths */}
            <div className="glass-card p-6 border border-white/5 space-y-4">
              <h2 className="text-md font-bold text-emerald-400 flex items-center gap-1.5">
                <span>🟢</span> Top Strengths
              </h2>
              <ul className="space-y-2.5 text-sm text-muted-foreground list-disc pl-4">
                {feedback.strengths?.map((str: string, i: number) => <li key={i}>{str}</li>) || (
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
                {feedback.weaknesses?.map((weak: string, i: number) => <li key={i}>{weak}</li>) || (
                  <li>No specific improvements highlighted.</li>
                )}
              </ul>
            </div>
          </div>

          {/* 4. Actionable recommendations & resources */}
          {feedback.areas_to_focus && feedback.areas_to_focus.length > 0 && (
            <div className="glass-card p-6 border border-white/5 space-y-4">
              <h2 className="text-md font-bold text-white">Focus Plan & Curated Resources</h2>
              <div className="space-y-4 divide-y divide-white/5">
                {feedback.areas_to_focus.map((item, idx: number) => (
                  <div key={idx} className={cn('pt-4 first:pt-0 space-y-1.5')}>
                    <h3 className="text-sm font-bold text-foreground capitalize">{item.area}</h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">{item.why}</p>
                    {item.resources && item.resources.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-1.5">
                        {item.resources.map((res: string, i: number) => (
                          <span key={i} className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 text-muted-foreground border border-white/5">
                            📚 {res}
                          </span>
                        ))}
                      </div>
                    )}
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
                    <p className="text-xs font-semibold text-muted-foreground uppercase">Question Asked</p>
                    <p className="text-sm text-white font-medium mt-0.5">{q.question_text}</p>
                  </div>
                  {q.answer_text && (
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground uppercase">Your Spoken Answer</p>
                      <p className="text-sm text-foreground mt-0.5 italic leading-relaxed">&ldquo;{q.answer_text}&rdquo;</p>
                    </div>
                  )}
                  {q.ai_feedback && (
                    <div className="p-3 rounded-lg bg-white/[0.02] border border-white/5">
                      <p className="text-xs font-semibold text-muted-foreground uppercase">ARIA Feedback</p>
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
          <h2 className="text-lg font-semibold text-foreground">Report Under Construction</h2>
          <p className="text-sm text-muted-foreground max-w-sm mx-auto">
            The interview was finished but a final report hasn&apos;t been successfully compiled or was abandoned mid-way.
          </p>
          <Link
            href={ROUTES.INTERVIEWS}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-semibold text-white bg-primary hover:bg-primary/95 transition-all"
          >
            Start New Simulation
          </Link>
        </div>
      )}
    </div>
  )
}
