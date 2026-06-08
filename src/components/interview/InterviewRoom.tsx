'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { clientLogger } from '@/lib/client-logger'
import { useInterview } from '@/hooks/useInterview'
import { useAntiCheat } from '@/hooks/useAntiCheat'
import { useFaceDetection } from '@/hooks/useFaceDetection'
import { useMediaRecorder } from '@/hooks/useMediaRecorder'
import { useInterviewStore } from '@/stores/interview.store'
import { useInterviewMedia } from '@/hooks/useInterviewMedia'
import { usePipDrag } from '@/hooks/usePipDrag'
import { ROUTES } from '@/constants/routes'
import type { Interview, InterviewQuestion } from '@/types/interview'

import { FullscreenOverlay } from './FullscreenOverlay'
import { AntiCheatMonitor } from './AntiCheatMonitor'
import { VideoFeed } from './VideoFeed'
import { InterviewCompletedView } from './InterviewCompletedView'
import { InterviewSessionWorkspace } from './InterviewSessionWorkspace'
import { InterviewSessionControls } from './InterviewSessionControls'

interface InterviewRoomProps {
  interviewId: string
  initialInterview: Interview
  initialQuestions: InterviewQuestion[]
}

/**
 * Orchestrator client component for the live interview simulation room.
 */
export function InterviewRoom({
  interviewId,
  initialInterview,
  initialQuestions,
}: InterviewRoomProps): React.JSX.Element {
  const router = useRouter()
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [cheatWarning, setCheatWarning] = useState<string | null>(null)
  const [criticalCheat, setCriticalCheat] = useState<boolean>(false)
  const [criticalCheatMessage, setCriticalCheatMessage] = useState<string | null>(null)
  const { pipPos, handleMouseDown } = usePipDrag()

  const containerRef = useRef<HTMLDivElement | null>(null)
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const pipRef = useRef<HTMLDivElement | null>(null)

  const {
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
  } = useInterview({
    interviewId,
    initialInterview,
    initialQuestions,
  })

  const handleViolation = useCallback(
    (type: string, severity: 'warning' | 'critical', message: string) => {
      if (severity === 'critical') {
        setCriticalCheat(true)
        setCriticalCheatMessage(message)
        stopAllSpeech()
      } else {
        setCheatWarning(message)
        setTimeout(() => setCheatWarning(null), 4000)
      }
    },
    [stopAllSpeech],
  )



  const { startRecording, stopRecording } = useMediaRecorder({
    interviewId,
    onViolation: handleViolation,
  })

  const { micStream, cameraStream, setMicStream } = useInterviewMedia({
    videoRef,
    stopRecording,
  })

  useEffect(() => {
    if (state === 'completed') stopRecording()
  }, [state, stopRecording])

  const enterFullscreen = useCallback(async () => {
    try {
      const elem = containerRef.current || document.documentElement
      if (elem.requestFullscreen) {
        await elem.requestFullscreen()
      } else if ('webkitRequestFullscreen' in elem) {
        await (elem as unknown as HTMLElement & { webkitRequestFullscreen?: () => Promise<void> }).webkitRequestFullscreen?.()
      }
      setIsFullscreen(true)

      if (state === 'idle') {
        setCriticalCheat(false)
        setCriticalCheatMessage(null)
        setCheatWarning(null)

        let activeMicStream = micStream
        if (!activeMicStream) {
          activeMicStream = await navigator.mediaDevices.getUserMedia({
            audio: true,
          })
          setMicStream(activeMicStream)
        }

        await startRecording(activeMicStream)
        startInterview()
      }
    } catch (err) {
      clientLogger.error('Failed to start interview recording', err)
      toast.error('Microphone and screen sharing access are required to begin the simulation room.')
      if (document.fullscreenElement) await document.exitFullscreen().catch(() => {})
      setIsFullscreen(false)
    }
  }, [state, startInterview, micStream, cameraStream, startRecording])

  useEffect(() => {
    const handleFullscreenChange = () => {
      const isCurrentlyFullscreen = !!document.fullscreenElement
      setIsFullscreen(isCurrentlyFullscreen)
      if (!isCurrentlyFullscreen && state !== 'idle' && state !== 'completed') {
        setCriticalCheat(true)
        setCriticalCheatMessage('Fullscreen mode exited! Please return to fullscreen to continue the interview.')
      }
    }

    document.addEventListener('fullscreenchange', handleFullscreenChange)
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange)
  }, [state])

  useAntiCheat({
    interviewId,
    questionNumber: currentQuestionIndex + 1,
    enabled: state !== 'idle' && state !== 'completed' && !criticalCheat,
    onViolation: handleViolation,
  })

  const { isLoaded: isFaceDetectorLoaded, verifyFace } = useFaceDetection({
    videoRef,
    enabled: state !== 'idle' && state !== 'completed' && isFullscreen && !criticalCheat,
    onViolation: handleViolation,
  })

  if (state === 'completed') {
    return (
      <InterviewCompletedView
        feedback={feedback}
        onReturn={() => {
          stopAllSpeech()
          router.push(ROUTES.DASHBOARD)
        }}
      />
    )
  }

  return (
    <div
      ref={containerRef}
      className="flex-1 bg-neutral-950 flex flex-col justify-between overflow-hidden relative p-6 select-none"
    >
      <FullscreenOverlay isFullscreen={isFullscreen} enterFullscreen={enterFullscreen} />
      <AntiCheatMonitor
        criticalCheat={criticalCheat}
        isFullscreen={isFullscreen}
        message={criticalCheatMessage}
        cameraStream={cameraStream}
        videoRef={videoRef}
        onResume={async () => {
          const hasFace = await verifyFace()
          if (!hasFace) {
            toast.error('No face detected! Please position yourself clearly in the camera view.')
            return
          }
          setCriticalCheat(false)
          setCriticalCheatMessage(null)
          setCheatWarning(null)
        }}
      />

      {isFullscreen && cameraStream && !criticalCheat && (
        <VideoFeed
          pipRef={pipRef}
          videoRef={videoRef}
          cameraStream={cameraStream}
          pipPos={pipPos}
          onMouseDown={handleMouseDown}
          isFaceDetectorLoaded={isFaceDetectorLoaded}
        />
      )}

      {cheatWarning && (
        <div
          role="alert"
          className="absolute top-6 left-1/2 -translate-x-1/2 z-30 px-6 py-3 rounded-xl bg-red-600/90 border border-red-500 text-white font-medium text-sm shadow-xl flex items-center gap-2 animate-bounce"
        >
          <span aria-hidden="true">⚠️</span> {cheatWarning}
        </div>
      )}

      <header className="flex justify-between items-center py-4 border-b border-white/5">
        <div>
          <span className="text-xs font-bold text-primary tracking-wider uppercase">ARIA Session</span>
          <h1 className="text-md font-bold text-white mt-0.5">{initialInterview.target_role}</h1>
        </div>
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <span>
            Question <strong className="text-white">{currentQuestionIndex + 1}</strong> of{' '}
            <strong className="text-white">{questions.length}</strong>
          </span>
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" aria-hidden="true" />
          <span className="capitalize">{initialInterview.interview_type} loop</span>
        </div>
      </header>

      <InterviewSessionWorkspace
        isAriaSpeaking={isAriaSpeaking}
        state={state}
        activeQuestion={questions[currentQuestionIndex]}
        transcript={transcript}
        interimTranscript={interimTranscript}
      />

      <InterviewSessionControls
        state={state}
        isMuted={isMuted}
        replayQuestion={replayQuestion}
        submitAnswer={() => submitAnswer(20)}
        toggleMute={toggleMute}
      />
    </div>
  )
}
