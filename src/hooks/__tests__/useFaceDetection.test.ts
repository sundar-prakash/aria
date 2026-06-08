import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useFaceDetection } from '../useFaceDetection'

const { mockEstimateFaces, mockDispose } = vi.hoisted(() => ({
  mockEstimateFaces: vi.fn(),
  mockDispose: vi.fn(),
}))

vi.mock('@tensorflow/tfjs-core', () => ({
  ready: vi.fn().mockResolvedValue(true),
}))

vi.mock('@tensorflow/tfjs-backend-webgl', () => ({}))

vi.mock('@tensorflow-models/face-detection', () => ({
  SupportedModels: {
    MediaPipeFaceDetector: 'MediaPipeFaceDetector',
  },
  createDetector: vi.fn().mockResolvedValue({
    estimateFaces: mockEstimateFaces,
    dispose: mockDispose,
  }),
}))

describe('useFaceDetection Hook', () => {
  const mockOnViolation = vi.fn()
  let videoRef: { current: HTMLVideoElement | null }

  beforeEach(() => {
    vi.clearAllMocks()
    vi.useFakeTimers()
    
    // Setup video element mock
    const mockVideo = document.createElement('video')
    Object.defineProperty(mockVideo, 'readyState', { value: 4, configurable: true })
    videoRef = { current: mockVideo }

    // Ensure we are not bypassing due to mock Supabase setting in environment
    vi.stubEnv('NEXT_PUBLIC_MOCK_SUPABASE', 'false')
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllEnvs()
  })

  it('should initialize successfully and load detector', async () => {
    const { result } = renderHook(() =>
      useFaceDetection({
        videoRef,
        enabled: true,
        onViolation: mockOnViolation,
      })
    )

    // Wait for async initialization
    await act(async () => {
      await vi.runOnlyPendingTimersAsync()
    })

    expect(result.current.isLoaded).toBe(true)
  })

  it('should trigger warning when zero faces are detected', async () => {
    mockEstimateFaces.mockResolvedValue([])

    renderHook(() =>
      useFaceDetection({
        videoRef,
        enabled: true,
        onViolation: mockOnViolation,
      })
    )

    // Wait for load
    await act(async () => {
      await vi.runOnlyPendingTimersAsync()
    })

    // Trigger timer tick
    await act(async () => {
      vi.advanceTimersByTime(2000)
      await vi.runOnlyPendingTimersAsync()
    })

    expect(mockOnViolation).toHaveBeenCalledWith(
      'face_not_detected',
      'critical',
      expect.stringContaining('Face not detected')
    )
  })

  it('should trigger critical violation when multiple faces are detected', async () => {
    mockEstimateFaces.mockResolvedValue([{}, {}])

    renderHook(() =>
      useFaceDetection({
        videoRef,
        enabled: true,
        onViolation: mockOnViolation,
      })
    )

    // Wait for load
    await act(async () => {
      await vi.runOnlyPendingTimersAsync()
    })

    // Trigger timer tick
    await act(async () => {
      vi.advanceTimersByTime(2000)
      await vi.runOnlyPendingTimersAsync()
    })

    expect(mockOnViolation).toHaveBeenCalledWith(
      'multiple_faces',
      'critical',
      expect.stringContaining('Multiple faces detected')
    )
  })

  it('should not trigger violations when exactly one face is detected', async () => {
    mockEstimateFaces.mockResolvedValue([{}])

    renderHook(() =>
      useFaceDetection({
        videoRef,
        enabled: true,
        onViolation: mockOnViolation,
      })
    )

    await act(async () => {
      await vi.runOnlyPendingTimersAsync()
    })

    await act(async () => {
      vi.advanceTimersByTime(2000)
      await vi.runOnlyPendingTimersAsync()
    })

    expect(mockOnViolation).not.toHaveBeenCalled()
  })
})
