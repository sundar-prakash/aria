'use client'

import React from 'react'
import { cn } from '@/lib/utils/cn'
import type { InterviewState } from '@/hooks/useInterview'
import type { InterviewQuestion } from '@/types/interview'

interface InterviewSessionWorkspaceProps {
  isAriaSpeaking: boolean
  state: InterviewState
  activeQuestion: InterviewQuestion | undefined
  transcript: string
  interimTranscript: string
}

/**
 * Main workspace area rendering the ARIA avatar, interactive waveform,
 * and current question/transcription status.
 */
export function InterviewSessionWorkspace({
  isAriaSpeaking,
  state,
  activeQuestion,
  transcript,
  interimTranscript,
}: InterviewSessionWorkspaceProps): React.JSX.Element {
  return (
    <div className="flex-1 flex flex-col items-center justify-center space-y-12 my-6">
      {/* ARIA Waveform Avatar */}
      <div className="flex flex-col items-center space-y-4">
        <div className="w-24 h-24 rounded-full bg-gradient-to-br from-violet-600/20 to-purple-600/20 border border-purple-500/20 flex items-center justify-center relative">
          <div className="absolute inset-0 rounded-full bg-purple-500/5 animate-ping" />
          <span className="text-3xl" aria-hidden="true">🤖</span>
        </div>

        {/* Animated Equalizer Waveform */}
        <div className="flex items-center gap-1.5 h-10 w-48 justify-center animate-fade-in">
          {Array.from({ length: 15 }).map((_, idx) => (
            <div
              key={idx}
              className={cn(
                'w-1 rounded-full bg-gradient-to-t from-violet-500 to-purple-400 transition-all duration-150',
                isAriaSpeaking
                  ? 'animate-waveform-aria'
                  : state === 'listening'
                    ? 'animate-waveform-mic'
                    : 'h-1.5 bg-white/20',
              )}
              style={{
                animationDelay: `${idx * 0.08}s`,
              }}
            />
          ))}
        </div>
        <span className="text-xs text-muted-foreground tracking-wide font-mono">
          {isAriaSpeaking
            ? 'ARIA is speaking…'
            : state === 'listening'
              ? 'Listening to you…'
              : state === 'processing'
                ? 'Grading answer…'
                : 'Idle'}
        </span>
      </div>

      {/* Question Display Card */}
      <div className="max-w-2xl w-full text-center space-y-4 px-4">
        <h2 className="text-2xl font-bold text-white leading-relaxed">
          {state === 'speaking_intro'
            ? 'Introduction'
            : activeQuestion?.question_text || 'Waiting to start…'}
        </h2>
      </div>

      {/* Live speech transcribing preview */}
      {state === 'listening' && (
        <div className="max-w-xl w-full glass-card p-4 border border-white/5 bg-white/[0.01] rounded-xl text-left min-h-[4rem] animate-fade-in">
          <p className="text-xs font-semibold text-muted-foreground uppercase mb-1">Live Transcript Preview</p>
          <p className="text-sm text-foreground italic leading-relaxed">
            {transcript || interimTranscript ? (
              <>
                {transcript} <span className="text-muted-foreground/60">{interimTranscript}</span>
              </>
            ) : (
              <span className="text-muted-foreground/40 font-mono">Speak your answer clearly...</span>
            )}
          </p>
        </div>
      )}
    </div>
  )
}
