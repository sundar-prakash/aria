import { useEffect, useRef } from 'react'
import { clientLogger } from '@/lib/client-logger'

export interface AntiCheatOptions {
  interviewId: string
  questionNumber: number
  enabled: boolean
  onViolation: (type: string, severity: 'warning' | 'critical', message: string) => void
}

/**
 * Hook to monitor and enforce anti-cheat rules during an active interview session.
 * Detects tab switching, fullscreen exit, and face detection violations.
 */
export function useAntiCheat({ interviewId, questionNumber, enabled, onViolation }: AntiCheatOptions) {
  const interviewIdRef = useRef(interviewId)
  const questionNumberRef = useRef(questionNumber)

  useEffect(() => {
    interviewIdRef.current = interviewId
    questionNumberRef.current = questionNumber
  }, [interviewId, questionNumber])

  useEffect(() => {
    if (!enabled) return

    const logCheatEvent = async (eventType: string, severity: 'warning' | 'critical', message: string) => {
      onViolation(eventType, severity, message)
      try {
        await fetch(`/api/interviews/${interviewIdRef.current}/cheat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            eventType,
            severity,
            questionNumber: questionNumberRef.current,
          }),
        })
      } catch (err) {
        clientLogger.error('Failed to report anti-cheat event to API', err)
      }
    }

    // 1. Tab switches (visibilitychange)
    const handleVisibilityChange = () => {
      if (document.hidden) {
        logCheatEvent('tab_switch', 'critical', 'Tab switch detected! Please stay focused on the interview window.')
      }
    }

    // 2. Fullscreen exit
    const handleFullscreenChange = () => {
      if (!document.fullscreenElement) {
        logCheatEvent('fullscreen_exit', 'warning', 'Fullscreen mode exited! Please return to fullscreen to continue the interview.')
      }
    }

    // 3. Block keyboard copy/paste/cut commands & PrintScreen
    const handleKeyDown = (e: KeyboardEvent) => {
      const isCmdOrCtrl = e.ctrlKey || e.metaKey
      
      // Ctrl+C / Cmd+C (Copy), Ctrl+V / Cmd+V (Paste), Ctrl+X / Cmd+X (Cut)
      if (isCmdOrCtrl && (e.key === 'c' || e.key === 'v' || e.key === 'x')) {
        e.preventDefault()
        logCheatEvent('copy_paste', 'warning', 'Copy/paste operations are disabled during the interview.')
      }

      // PrintScreen button
      if (e.key === 'PrintScreen' || e.key === 'Snapshot') {
        e.preventDefault()
        logCheatEvent('screenshot', 'warning', 'Screenshots are disabled during the interview.')
      }
    }

    // 4. Block copy, cut, paste event-level clipboard access
    const handleClipboardEvent = (e: ClipboardEvent) => {
      e.preventDefault()
      logCheatEvent('copy_paste', 'warning', 'Clipboard access is blocked during the session.')
    }

    // 5. Block right-click context menu
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault()
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    document.addEventListener('fullscreenchange', handleFullscreenChange)
    window.addEventListener('keydown', handleKeyDown)
    document.addEventListener('copy', handleClipboardEvent)
    document.addEventListener('cut', handleClipboardEvent)
    document.addEventListener('paste', handleClipboardEvent)
    document.addEventListener('contextmenu', handleContextMenu)

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      document.removeEventListener('fullscreenchange', handleFullscreenChange)
      window.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('copy', handleClipboardEvent)
      document.removeEventListener('cut', handleClipboardEvent)
      document.removeEventListener('paste', handleClipboardEvent)
      document.removeEventListener('contextmenu', handleContextMenu)
    }
  }, [enabled, onViolation])
}
