/* eslint-disable @typescript-eslint/no-this-alias */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act, waitFor } from '@testing-library/react'
import { useInterview } from '../useInterview'

// Mock classes
class MockAudio {
  url: string
  onended: (() => void) | null = null
  onerror: ((e: any) => void) | null = null
  constructor(url: string) {
    this.url = url
  }
  play() {
    setTimeout(() => {
      if (this.onended) this.onended()
    }, 5)
    return Promise.resolve()
  }
  pause() {}
}

class MockSpeechSynthesisUtterance {
  text: string
  onend: (() => void) | null = null
  onerror: (() => void) | null = null
  voice: any = null
  rate = 1
  pitch = 1
  constructor(text: string) {
    this.text = text
  }
}

let lastSpeechRecognitionInstance: any = null

class MockSpeechRecognition {
  continuous = false
  interimResults = false
  lang = ''
  onresult: ((event: any) => void) | null = null
  onerror: ((event: any) => void) | null = null
  constructor() {
    lastSpeechRecognitionInstance = this
  }
  start = vi.fn()
  stop = vi.fn()
}

describe('useInterview Hook', () => {
  const mockFetch = vi.fn()
  const mockSpeechSynthesis = {
    speak: vi.fn().mockImplementation((utterance) => {
      setTimeout(() => {
        if (utterance.onend) utterance.onend()
      }, 5)
    }),
    cancel: vi.fn(),
    getVoices: vi.fn().mockReturnValue([{ name: 'Google US English', lang: 'en-US' }]),
  }

  const mockInterviewData = {
    id: 'test-interview-id',
    target_role: 'Senior React Developer',
    interview_type: 'technical',
    difficulty: 'senior',
    total_questions: 2,
    status: 'pending',
    created_at: new Date().toISOString(),
  }

  const mockQuestions = [
    {
      id: 'q-1',
      interview_id: 'test-interview-id',
      question_number: 1,
      question_text: 'What is React?',
      question_type: 'technical',
      answer_text: null,
      score: null,
      score_breakdown: null,
      ai_feedback: null,
      time_taken_seconds: null,
    },
    {
      id: 'q-2',
      interview_id: 'test-interview-id',
      question_number: 2,
      question_text: 'What is Next.js?',
      question_type: 'technical',
      answer_text: null,
      score: null,
      score_breakdown: null,
      ai_feedback: null,
      time_taken_seconds: null,
    },
  ]

  beforeEach(() => {
    vi.clearAllMocks()
    lastSpeechRecognitionInstance = null

    // Set globals
    ;(global as any).Audio = MockAudio as any
    ;(global as any).SpeechSynthesisUtterance = MockSpeechSynthesisUtterance as any
    ;(global as any).SpeechRecognition = MockSpeechRecognition as any
    ;(global as any).webkitSpeechRecognition = MockSpeechRecognition as any
    global.fetch = mockFetch

    Object.defineProperty(window, 'speechSynthesis', {
      value: mockSpeechSynthesis,
      writable: true,
      configurable: true,
    })

    // Suppress console warn/error
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('should initialize with idle state', () => {
    const { result } = renderHook(() =>
      useInterview({
        interviewId: 'test-interview-id',
        initialInterview: mockInterviewData as any,
        initialQuestions: mockQuestions as any,
      }),
    )

    expect(result.current.state).toBe('idle')
    expect(result.current.currentQuestionIndex).toBe(0)
    expect(result.current.transcript).toBe('')
    expect(result.current.isMuted).toBe(false)
  })

  it('should transition through startInterview correctly and support TTS fallback', async () => {
    // Mock the patch status and API TTS requests
    mockFetch.mockImplementation(async (url: string) => {
      if (url.includes('/api/interviews/')) {
        return { ok: true, json: async () => ({ success: true }) }
      }
      if (url.includes('/api/ai/tts')) {
        // Mock returning a genuine audio file to test audio play flow
        return {
          ok: true,
          headers: { get: () => 'audio/mpeg' },
          blob: async () => new Blob(),
        }
      }
      return { ok: false }
    })

    const { result } = renderHook(() =>
      useInterview({
        interviewId: 'test-interview-id',
        initialInterview: mockInterviewData as any,
        initialQuestions: mockQuestions as any,
      }),
    )

    // Start interview
    await act(async () => {
      await result.current.startInterview()
    })

    // Assert fetch updates the db
    expect(mockFetch).toHaveBeenCalledWith(
      '/api/interviews/test-interview-id',
      expect.objectContaining({
        method: 'PATCH',
        body: expect.stringContaining('in_progress'),
      }),
    )

    // Wait for the state machine to transition to listening
    await waitFor(() => {
      expect(result.current.state).toBe('listening')
    })
    expect(lastSpeechRecognitionInstance.start).toHaveBeenCalled()
  })

  it('should process answering, scoring, and finalizing correctly', async () => {
    mockFetch.mockImplementation(async (url: string) => {
      if (url.includes('/api/interviews/')) {
        return { ok: true, json: async () => ({ success: true }) }
      }
      if (url.includes('/api/ai/tts')) {
        // Force fallback to window.speechSynthesis
        return { ok: false }
      }
      if (url.includes('/api/ai/analyze-answer')) {
        return {
          ok: true,
          json: async () => ({
            score: 8,
            one_line_feedback: 'Good answer on React component state.',
            breakdown: { clarity: 8 },
          }),
        }
      }
      if (url.includes('/api/ai/generate-feedback')) {
        return {
          ok: true,
          json: async () => ({
            overall_score: 85,
            summary: 'Great interview',
          }),
        }
      }
      return { ok: false }
    })

    const { result } = renderHook(() =>
      useInterview({
        interviewId: 'test-interview-id',
        initialInterview: mockInterviewData as any,
        initialQuestions: mockQuestions as any,
      }),
    )

    // Start interview
    await act(async () => {
      await result.current.startInterview()
    })

    await waitFor(() => {
      expect(result.current.state).toBe('listening')
    })

    // Simulate speech transcription event with isFinal: true
    act(() => {
      if (lastSpeechRecognitionInstance && lastSpeechRecognitionInstance.onresult) {
        const resultItem = [{ transcript: 'React is a library' }] as any
        resultItem.isFinal = true
        lastSpeechRecognitionInstance.onresult({
          resultIndex: 0,
          results: [resultItem],
        } as any)
      }
    })

    // Expect transcript updated
    expect(result.current.transcript).toBe('React is a library')

    // Submit answer for first question
    await act(async () => {
      await result.current.submitAnswer(10)
    })

    // Verifies that analyze-answer endpoint was hit
    expect(mockFetch).toHaveBeenCalledWith(
      '/api/ai/analyze-answer',
      expect.objectContaining({
        method: 'POST',
        body: expect.stringContaining('React is a library'),
      }),
    )

    // Verify first question score is updated in local state
    expect(result.current.questions[0].score).toBe(8)
    expect(result.current.questions[0].ai_feedback).toBe('Good answer on React component state.')

    // Because there is a second question, wait for transition to listening
    await waitFor(() => {
      expect(result.current.state).toBe('listening')
    })
    expect(result.current.currentQuestionIndex).toBe(1)

    // Submit answer for second question
    await act(async () => {
      await result.current.submitAnswer(15)
    })

    // Since there are no more questions, wait for transition to completed
    await waitFor(() => {
      expect(result.current.state).toBe('completed')
    })

    expect(result.current.feedback).toEqual({ overall_score: 85, summary: 'Great interview' })
  })

  it('should support voice controls (mute/unmute, replay question, stop speech)', async () => {
    mockFetch.mockImplementation(async (url: string) => {
      if (url.includes('/api/interviews/')) {
        return { ok: true, json: async () => ({ success: true }) }
      }
      return { ok: false }
    })

    const { result } = renderHook(() =>
      useInterview({
        interviewId: 'test-interview-id',
        initialInterview: mockInterviewData as any,
        initialQuestions: mockQuestions as any,
      }),
    )

    // Start interview
    await act(async () => {
      await result.current.startInterview()
    })

    await waitFor(() => {
      expect(result.current.state).toBe('listening')
    })

    // Test toggle mute
    act(() => {
      result.current.toggleMute()
    })
    expect(result.current.isMuted).toBe(true)
    expect(lastSpeechRecognitionInstance.stop).toHaveBeenCalled()

    // Test unmute
    act(() => {
      result.current.toggleMute()
    })
    expect(result.current.isMuted).toBe(false)
    expect(lastSpeechRecognitionInstance.start).toHaveBeenCalledTimes(2) // start on intro end, start on unmute

    // Test replay question
    await act(async () => {
      await result.current.replayQuestion()
    })
    expect(mockSpeechSynthesis.speak).toHaveBeenCalled()

    // Test stop all speech
    act(() => {
      result.current.stopAllSpeech()
    })
    expect(mockSpeechSynthesis.cancel).toHaveBeenCalled()
    expect(result.current.isAriaSpeaking).toBe(false)
  })
})
