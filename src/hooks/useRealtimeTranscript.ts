'use client'

/* eslint-disable react-hooks/set-state-in-effect */

import { useEffect, useRef, useState } from 'react'
import { clientLogger } from '@/lib/client-logger'

interface TranscriptEntry {
  questionNumber: number
  questionText: string
  answerText: string
  score: number | null
  timestamp: string
}

interface UseRealtimeTranscriptOptions {
  interviewId: string
  enabled: boolean
}

/**
 * Hook for syncing live interview transcript via Supabase Realtime.
 * Currently a stub — will be fully implemented in Phase 5 with
 * Supabase Realtime subscriptions for multi-device transcript sync.
 *
 * @param options - Interview ID and enabled flag
 * @returns Transcript entries and connection status
 */
/**
 * Hook to synchronize interview transcripts in real-time using Supabase subscriptions.
 */
export function useRealtimeTranscript({ interviewId, enabled }: UseRealtimeTranscriptOptions) {
  const [entries, setEntries] = useState<TranscriptEntry[]>([])
  const [isConnected, setIsConnected] = useState(false)
  const channelRef = useRef<unknown>(null)

  useEffect(() => {
    if (!enabled || !interviewId) return

    // Stub: In Phase 5, this will subscribe to Supabase Realtime channel
    // for the interview_questions table filtered by interview_id
    clientLogger.info('Realtime transcript subscription stub', { interviewId })
    setIsConnected(true)

    return () => {
      setIsConnected(false)
      channelRef.current = null
    }
  }, [interviewId, enabled])

  /** Add a local transcript entry (used before realtime sync) */
  const addEntry = (entry: TranscriptEntry) => {
    setEntries((prev) => [...prev, entry])
  }

  return {
    entries,
    isConnected,
    addEntry,
  }
}
