'use client'

import React from 'react'
import type { InterviewFeedback } from '@/types/interview'

interface InterviewCompletedViewProps {
  feedback: InterviewFeedback | null
  onReturn: () => void
}

/**
 * Screen shown once the interview finishes and results are generated.
 */
export function InterviewCompletedView({
  feedback,
  onReturn,
}: InterviewCompletedViewProps): React.JSX.Element {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8 bg-neutral-950 text-center space-y-6">
      <div className="text-6xl animate-bounce" aria-hidden="true">🎉</div>
      <h1 className="text-3xl font-extrabold text-white">Interview Complete!</h1>
      <p className="text-muted-foreground max-w-md">
        Great job! ARIA has evaluated your loop and written your feedback details report to the logs database.
      </p>

      {feedback ? (
        <div className="glass-card p-6 border border-white/10 max-w-lg w-full text-left space-y-4">
          <h2 className="text-lg font-bold text-foreground">Initial Assessment Summary</h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 bg-white/5 rounded-xl text-center">
              <span className="block text-2xl font-black text-primary">{feedback.overall_score}%</span>
              <span className="text-[10px] text-muted-foreground uppercase">Overall Score</span>
            </div>
            <div className="p-3 bg-white/5 rounded-xl text-center">
              <span className="block text-sm font-bold text-emerald-400 capitalize">
                {feedback.hire_recommendation?.replace('_', ' ')}
              </span>
              <span className="text-[10px] text-muted-foreground uppercase">Recommendation</span>
            </div>
          </div>
          <p className="text-sm text-muted-foreground italic">&ldquo;{feedback.summary}&rdquo;</p>
        </div>
      ) : (
        <div className="w-16 h-16 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
      )}

      <button
        onClick={onReturn}
        className="px-6 py-3 rounded-xl font-semibold text-sm text-white bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 transition-all shadow-lg shadow-purple-500/20"
      >
        Return to Dashboard
      </button>
    </div>
  )
}
