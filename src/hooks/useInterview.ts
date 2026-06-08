/* eslint-disable react-hooks/set-state-in-effect */
import { useState, useEffect, useRef, useCallback } from 'react'
import { clientLogger } from '@/lib/client-logger'
import type { Interview, InterviewQuestion, InterviewFeedback } from '@/types/interview'
import { useVoiceRecorder } from '@/hooks/useVoiceRecorder'
import { useARIA } from '@/hooks/useARIA'

export type InterviewState =
  | 'idle'
  | 'speaking_intro'
  | 'speaking_question'
  | 'listening'
  | 'processing'
  | 'speaking_feedback'
  | 'completing'
  | 'completed'

interface UseInterviewOptions {
  interviewId: string
  initialInterview: Interview
  initialQuestions: InterviewQuestion[]
  onStateChange?: (state: InterviewState) => void
  onQuestionChange?: (index: number) => void
}

interface AnalyzeAnswerPayload {
  score: number
  breakdown: {
    accuracy: number
    clarity: number
    relevance: number
    depth: number
    confidence: number
  }
  one_line_feedback: string
  next_question?: InterviewQuestion
}

/**
 * Main interview engine state machine and controller hook.
 */
export function useInterview({
  interviewId,
  initialInterview,
  initialQuestions,
  onStateChange,
  onQuestionChange,
}: UseInterviewOptions) {
  const [state, setState] = useState<InterviewState>('idle')
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [questions, setQuestions] = useState<InterviewQuestion[]>(initialQuestions)
  const [feedback, setFeedback] = useState<InterviewFeedback | null>(null)

  const {
    transcript,
    interimTranscript,
    isMuted,
    startListening,
    stopListening,
    toggleMute: toggleMicMute,
    setTranscript,
  } = useVoiceRecorder()

  const { isAriaSpeaking, speakText, stopAllSpeech } = useARIA()

  const stateRef = useRef<InterviewState>('idle')
  const questionIndexRef = useRef(0)
  const interactionIdRef = useRef(0)

  // Keep refs in sync for handlers
  useEffect(() => {
    stateRef.current = state
  }, [state])

  useEffect(() => {
    questionIndexRef.current = currentQuestionIndex
  }, [currentQuestionIndex])

  const transitionTo = useCallback((nextState: InterviewState) => {
    setState(nextState)
    if (onStateChange) onStateChange(nextState)
  }, [onStateChange])

  // Speak current question
  const askQuestion = useCallback(async (idx: number) => {
    const currentInteraction = ++interactionIdRef.current

    if (idx >= questions.length) {
      transitionTo('completing')
      return
    }

    const currentQ = questions[idx]
    if (onQuestionChange) onQuestionChange(idx)

    transitionTo('speaking_question')
    stopListening()
    
    await speakText(currentQ.question_text)
    
    // Only transition to listening if this interaction wasn't aborted
    if (interactionIdRef.current === currentInteraction) {
      transitionTo('listening')
    }
  }, [questions, speakText, transitionTo, onQuestionChange, stopListening])

  // Start welcome message
  const startInterview = useCallback(async () => {
    if (stateRef.current !== 'idle') return

    const currentInteraction = ++interactionIdRef.current

    await fetch(`/api/interviews/${interviewId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'in_progress', started_at: new Date().toISOString() }),
    })

    if (interactionIdRef.current !== currentInteraction) return

    transitionTo('speaking_intro')
    const introMsg = `Welcome to your interview session. I am ARIA, your artificial intelligence interview coach. We will go through ${questions.length} questions today. Let's start with the first question.`
    await speakText(introMsg)

    if (interactionIdRef.current === currentInteraction) {
      askQuestion(0)
    }
  }, [interviewId, questions.length, speakText, transitionTo, askQuestion])

  useEffect(() => {
    if (state === 'listening') {
      startListening()
    } else {
      stopListening()
    }
  }, [state, startListening, stopListening])

  const callAnalyzeAnswerAPI = useCallback(async (
    currentQ: InterviewQuestion,
    answerText: string,
    timeTakenSeconds: number,
  ): Promise<AnalyzeAnswerPayload> => {
    const res = await fetch('/api/ai/analyze-answer', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        interviewId,
        questionId: currentQ.id,
        questionText: currentQ.question_text,
        answerText,
        questionNumber: currentQ.question_number,
        timeTakenSeconds,
      }),
    })

    if (!res.ok) throw new Error('Answer submission failed')
    return res.json()
  }, [interviewId])

  const updateQuestionState = useCallback((
    idx: number,
    answerText: string,
    evaluation: AnalyzeAnswerPayload,
    timeTakenSeconds: number,
  ) => {
    setQuestions((prev) => {
      const next = [...prev]
      next[idx] = {
        ...next[idx],
        answer_text: answerText,
        score: evaluation.score,
        score_breakdown: evaluation.breakdown,
        ai_feedback: evaluation.one_line_feedback,
        time_taken_seconds: timeTakenSeconds,
      }
      if (evaluation.next_question) {
        next.push(evaluation.next_question)
      }
      return next
    })
  }, [])

  const advanceToNextQuestion = useCallback((idx: number) => {
    const nextIdx = idx + 1
    if (nextIdx < questions.length) {
      setCurrentQuestionIndex(nextIdx)
      askQuestion(nextIdx)
    } else {
      transitionTo('completing')
    }
  }, [questions.length, transitionTo, askQuestion])

  // Submit response
  const submitAnswer = useCallback(async (timeTakenSeconds: number = 25) => {
    if (stateRef.current !== 'listening') return
    transitionTo('processing')

    const currentInteraction = ++interactionIdRef.current
    const idx = questionIndexRef.current
    const currentQ = questions[idx]
    const answerText = transcript || '[No answer spoken]'

    try {
      const evaluation = await callAnalyzeAnswerAPI(currentQ, answerText, timeTakenSeconds)
      if (interactionIdRef.current !== currentInteraction) return
      
      updateQuestionState(idx, answerText, evaluation, timeTakenSeconds)

      transitionTo('speaking_feedback')
      const feedbackMessage = evaluation.one_line_feedback || 'Got it, let\'s move on.'
      await speakText(feedbackMessage)

      if (interactionIdRef.current === currentInteraction) {
        advanceToNextQuestion(idx)
      }
    } catch (err) {
      clientLogger.error('Submit answer error', err)
      if (interactionIdRef.current === currentInteraction) {
        advanceToNextQuestion(idx)
      }
    }
  }, [transcript, speakText, transitionTo, callAnalyzeAnswerAPI, updateQuestionState, advanceToNextQuestion, questions])

  // Finalize reports
  const finalizeInterview = useCallback(async () => {
    if (stateRef.current !== 'completing') return
    const currentInteraction = ++interactionIdRef.current

    try {
      const res = await fetch('/api/ai/generate-feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ interviewId }),
      })

      if (!res.ok) throw new Error('Failed to generate report')
      const report = await res.json()
      
      if (interactionIdRef.current !== currentInteraction) return
      
      setFeedback(report)

      transitionTo('completed')
      await speakText(
        'Congratulations! We have completed the interview session and compiled your comprehensive feedback report. Well done.',
      )
    } catch (err) {
      clientLogger.error('Finalize interview error', err)
      if (interactionIdRef.current === currentInteraction) {
        transitionTo('completed')
      }
    }
  }, [interviewId, speakText, transitionTo])

  useEffect(() => {
    if (state === 'completing') {
      finalizeInterview()
    }
  }, [state, finalizeInterview])

  const replayQuestion = useCallback(() => {
    const idx = questionIndexRef.current
    if (idx < questions.length) {
      stopAllSpeech()
      askQuestion(idx)
    }
  }, [questions.length, stopAllSpeech, askQuestion])

  const toggleMute = useCallback(() => {
    const shouldListen = stateRef.current === 'listening'
    toggleMicMute(shouldListen)
  }, [toggleMicMute])

  return {
    state,
    questions,
    currentQuestionIndex,
    transcript,
    interimTranscript,
    isMuted,
    feedback,
    isAriaSpeaking,
    startInterview,
    submitAnswer,
    replayQuestion,
    toggleMute,
    stopAllSpeech,
  }
}
