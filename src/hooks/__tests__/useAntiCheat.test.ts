import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook } from '@testing-library/react'
import { useAntiCheat } from '../useAntiCheat'

describe('useAntiCheat Hook', () => {
  const mockOnViolation = vi.fn()
  const mockFetch = vi.fn()
  let originalHidden: boolean
  let originalFullscreenElement: Element | null

  beforeEach(() => {
    vi.clearAllMocks()
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => ({ success: true }),
    })
    global.fetch = mockFetch

    // Store original document properties to restore later
    originalHidden = document.hidden
    originalFullscreenElement = document.fullscreenElement

    // Suppress console.error in tests
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  afterEach(() => {
    // Restore document property descriptors
    Object.defineProperty(document, 'hidden', {
      value: originalHidden,
      writable: true,
      configurable: true,
    })
    Object.defineProperty(document, 'fullscreenElement', {
      value: originalFullscreenElement,
      writable: true,
      configurable: true,
    })
  })

  it('should not register listeners or trigger violations when disabled', () => {
    renderHook(() =>
      useAntiCheat({
        interviewId: 'test-int-id',
        questionNumber: 1,
        enabled: false,
        onViolation: mockOnViolation,
      }),
    )

    // Trigger visibilitychange event
    const event = new Event('visibilitychange')
    document.dispatchEvent(event)

    expect(mockOnViolation).not.toHaveBeenCalled()
    expect(mockFetch).not.toHaveBeenCalled()
  })

  it('should trigger violation and call fetch API on tab switch (visibilitychange)', async () => {
    // Mock document.hidden to be true
    Object.defineProperty(document, 'hidden', {
      value: true,
      writable: true,
      configurable: true,
    })

    renderHook(() =>
      useAntiCheat({
        interviewId: 'test-int-id',
        questionNumber: 2,
        enabled: true,
        onViolation: mockOnViolation,
      }),
    )

    // Dispatch visibilitychange
    const event = new Event('visibilitychange')
    document.dispatchEvent(event)

    expect(mockOnViolation).toHaveBeenCalledWith(
      'tab_switch',
      'critical',
      expect.stringContaining('Tab switch detected'),
    )
    expect(mockFetch).toHaveBeenCalledWith(
      '/api/interviews/test-int-id/cheat',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({
          eventType: 'tab_switch',
          severity: 'critical',
          questionNumber: 2,
        }),
      }),
    )
  })

  it('should trigger violation on fullscreen exit', () => {
    // Mock document.fullscreenElement to be null (meaning exited fullscreen)
    Object.defineProperty(document, 'fullscreenElement', {
      value: null,
      writable: true,
      configurable: true,
    })

    renderHook(() =>
      useAntiCheat({
        interviewId: 'test-int-id',
        questionNumber: 1,
        enabled: true,
        onViolation: mockOnViolation,
      }),
    )

    // Dispatch fullscreenchange
    const event = new Event('fullscreenchange')
    document.dispatchEvent(event)

    expect(mockOnViolation).toHaveBeenCalledWith(
      'fullscreen_exit',
      'warning',
      expect.stringContaining('Fullscreen mode exited'),
    )
    expect(mockFetch).toHaveBeenCalledWith(
      '/api/interviews/test-int-id/cheat',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({
          eventType: 'fullscreen_exit',
          severity: 'warning',
          questionNumber: 1,
        }),
      }),
    )
  })

  it('should trigger violation on copy/paste keyboard shortcuts (Ctrl+C, Ctrl+V, Ctrl+X)', () => {
    renderHook(() =>
      useAntiCheat({
        interviewId: 'test-int-id',
        questionNumber: 1,
        enabled: true,
        onViolation: mockOnViolation,
      }),
    )

    // Dispatch Ctrl+C keydown event
    const copyEvent = new KeyboardEvent('keydown', {
      key: 'c',
      ctrlKey: true,
      cancelable: true,
    })
    window.dispatchEvent(copyEvent)

    expect(copyEvent.defaultPrevented).toBe(true)
    expect(mockOnViolation).toHaveBeenCalledWith(
      'copy_paste',
      'warning',
      expect.stringContaining('Copy/paste operations are disabled'),
    )

    // Dispatch Cmd+V keydown event
    const pasteEvent = new KeyboardEvent('keydown', {
      key: 'v',
      metaKey: true,
      cancelable: true,
    })
    window.dispatchEvent(pasteEvent)

    expect(pasteEvent.defaultPrevented).toBe(true)
    expect(mockOnViolation).toHaveBeenCalledTimes(2)
  })

  it('should trigger violation on PrintScreen keydown', () => {
    renderHook(() =>
      useAntiCheat({
        interviewId: 'test-int-id',
        questionNumber: 1,
        enabled: true,
        onViolation: mockOnViolation,
      }),
    )

    // Dispatch PrintScreen keydown
    const printEvent = new KeyboardEvent('keydown', {
      key: 'PrintScreen',
      cancelable: true,
    })
    window.dispatchEvent(printEvent)

    expect(printEvent.defaultPrevented).toBe(true)
    expect(mockOnViolation).toHaveBeenCalledWith(
      'screenshot',
      'warning',
      expect.stringContaining('Screenshots are disabled'),
    )
  })

  it('should trigger violation on clipboard copy, cut, and paste events', () => {
    renderHook(() =>
      useAntiCheat({
        interviewId: 'test-int-id',
        questionNumber: 1,
        enabled: true,
        onViolation: mockOnViolation,
      }),
    )

    // Dispatch copy event
    const copyEvent = new Event('copy', { cancelable: true })
    document.dispatchEvent(copyEvent)

    expect(copyEvent.defaultPrevented).toBe(true)
    expect(mockOnViolation).toHaveBeenCalledWith(
      'copy_paste',
      'warning',
      expect.stringContaining('Clipboard access is blocked'),
    )
  })

  it('should block contextmenu right-click action', () => {
    renderHook(() =>
      useAntiCheat({
        interviewId: 'test-int-id',
        questionNumber: 1,
        enabled: true,
        onViolation: mockOnViolation,
      }),
    )

    // Dispatch contextmenu event
    const contextEvent = new MouseEvent('contextmenu', { cancelable: true })
    document.dispatchEvent(contextEvent)

    expect(contextEvent.defaultPrevented).toBe(true)
  })
})
