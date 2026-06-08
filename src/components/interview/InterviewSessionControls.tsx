'use client'

import React from 'react'
import { cn } from '@/lib/utils/cn'
import type { InterviewState } from '@/hooks/useInterview'

interface InterviewSessionControlsProps {
  state: InterviewState
  isMuted: boolean
  replayQuestion: () => void
  submitAnswer: () => void
  toggleMute: () => void
}

/**
 * Control bar shown at the bottom of the active simulation workspace.
 */
export function InterviewSessionControls({
  state,
  isMuted,
  replayQuestion,
  submitAnswer,
  toggleMute,
}: InterviewSessionControlsProps): React.JSX.Element {
  return (
    <footer className="flex justify-between items-center py-6 border-t border-white/5">
      <button
        onClick={replayQuestion}
        disabled={state === 'speaking_intro' || state === 'processing'}
        className="px-4 py-2.5 rounded-xl border border-white/10 bg-white/5 text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-white/10 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
      >
        🎙️ Replay Question
      </button>

      {/* Action button */}
      {state === 'listening' ? (
        <button
          onClick={submitAnswer}
          className="px-6 py-3 rounded-xl font-bold text-sm text-white bg-emerald-600 hover:bg-emerald-500 transition-all shadow-lg shadow-emerald-500/20 animate-pulse"
        >
          ✓ Done Speaking
        </button>
      ) : (
        <div className="text-xs text-muted-foreground italic">
          {state === 'speaking_question' && 'Question playing...'}
          {state === 'processing' && 'ARIA is evaluating your answer...'}
        </div>
      )}

      <button
        onClick={toggleMute}
        disabled={state !== 'listening'}
        className={cn(
          'px-4 py-2.5 rounded-xl border border-white/10 text-xs font-semibold transition-all disabled:opacity-30 disabled:cursor-not-allowed',
          isMuted
            ? 'bg-red-500/20 border-red-500 text-red-400'
            : 'bg-white/5 text-muted-foreground hover:text-foreground hover:bg-white/10',
        )}
      >
        {isMuted ? '🔇 Unmute Mic' : '🎙️ Mute Mic'}
      </button>
    </footer>
  )
}
