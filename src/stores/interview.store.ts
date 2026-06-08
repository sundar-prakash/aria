import { create } from 'zustand'
import type { InterviewState } from '@/hooks/useInterview'

interface InterviewStoreState {
  /** Current live interview ID */
  activeInterviewId: string | null
  /** Interview engine state */
  engineState: InterviewState
  /** Current question index (0-based) */
  currentQuestionIndex: number
  /** Elapsed time in seconds */
  elapsedSeconds: number
  /** Count of anti-cheat warnings by type */
  cheatWarningCounts: Record<string, number>
  /** Whether fullscreen is active */
  isFullscreen: boolean
  preflightScreenStream: MediaStream | null
  preflightCameraStream: MediaStream | null
  preflightMicStream: MediaStream | null

  // Actions
  /** Set the active interview */
  setActiveInterview: (id: string) => void
  /** Update engine state */
  setEngineState: (state: InterviewState) => void
  /** Move to next question */
  setQuestionIndex: (index: number) => void
  /** Increment elapsed timer */
  tick: () => void
  /** Record a cheat event */
  recordCheatWarning: (type: string) => void
  /** Toggle fullscreen tracking */
  setFullscreen: (active: boolean) => void
  /** Store preflight screen stream */
  setPreflightScreenStream: (stream: MediaStream | null) => void
  /** Store preflight camera stream */
  setPreflightCameraStream: (stream: MediaStream | null) => void
  /** Store preflight mic stream */
  setPreflightMicStream: (stream: MediaStream | null) => void
  /** Reset store */
  reset: () => void
}

const initialState = {
  activeInterviewId: null,
  engineState: 'idle' as InterviewState,
  currentQuestionIndex: 0,
  elapsedSeconds: 0,
  cheatWarningCounts: {} as Record<string, number>,
  isFullscreen: false,
  preflightScreenStream: null as MediaStream | null,
  preflightCameraStream: null as MediaStream | null,
  preflightMicStream: null as MediaStream | null,
}

/**
 * Zustand store for live interview client state.
 * Tracks active interview, engine state, timing, and cheat warnings.
 */
export const useInterviewStore = create<InterviewStoreState>((set) => ({
  ...initialState,

  setActiveInterview: (id) => set({ activeInterviewId: id }),
  setEngineState: (state) => set({ engineState: state }),
  setQuestionIndex: (index) => set({ currentQuestionIndex: index }),
  tick: () => set((s) => ({ elapsedSeconds: s.elapsedSeconds + 1 })),
  recordCheatWarning: (type) =>
    set((s) => ({
      cheatWarningCounts: {
        ...s.cheatWarningCounts,
        [type]: (s.cheatWarningCounts[type] ?? 0) + 1,
      },
    })),
  setFullscreen: (active) => set({ isFullscreen: active }),
  setPreflightScreenStream: (stream) => set({ preflightScreenStream: stream }),
  setPreflightCameraStream: (stream) => set({ preflightCameraStream: stream }),
  setPreflightMicStream: (stream) => set({ preflightMicStream: stream }),
  reset: () => {
    // Make sure we stop any active preflight tracks when resetting
    set((s) => {
      s.preflightScreenStream?.getTracks().forEach((t: MediaStreamTrack) => t.stop())
      s.preflightCameraStream?.getTracks().forEach((t: MediaStreamTrack) => t.stop())
      s.preflightMicStream?.getTracks().forEach((t: MediaStreamTrack) => t.stop())
      return initialState
    })
  },
}))
