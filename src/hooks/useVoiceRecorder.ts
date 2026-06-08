import { useState, useEffect, useRef, useCallback } from 'react'
import { clientLogger } from '@/lib/client-logger'

// Web Speech API Types
interface SpeechRecognitionAlternative {
  transcript: string
  confidence: number
}

interface SpeechRecognitionResult {
  isFinal: boolean
  length: number
  [index: number]: SpeechRecognitionAlternative
}

interface SpeechRecognitionResultList {
  length: number
  [index: number]: SpeechRecognitionResult
}

interface SpeechRecognitionEvent {
  resultIndex: number
  results: SpeechRecognitionResultList
}

interface SpeechRecognitionErrorEvent {
  error: string
  message: string
}

interface SpeechRecognitionInstance {
  continuous: boolean
  interimResults: boolean
  lang: string
  onresult: ((ev: SpeechRecognitionEvent) => void) | null
  onerror: ((ev: SpeechRecognitionErrorEvent) => void) | null
  onend: (() => void) | null
  start(): void
  stop(): void
  abort(): void
}

interface WindowWithSpeechRecognition extends Window {
  SpeechRecognition?: new () => SpeechRecognitionInstance
  webkitSpeechRecognition?: new () => SpeechRecognitionInstance
}

/**
 * Custom hook for microphone control and Speech-to-Text transcription.
 */
export function useVoiceRecorder() {
  const [transcript, setTranscript] = useState('')
  const [interimTranscript, setInterimTranscript] = useState('')
  const [isMuted, setIsMuted] = useState(false)
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null)
  const isListeningRef = useRef(false)
  const intendedListeningRef = useRef(false)
  const isMutedRef = useRef(false)

  // Initialize Speech Recognition
  useEffect(() => {
    if (typeof window === 'undefined') return

    let SpeechRecognition =
      (window as unknown as WindowWithSpeechRecognition).SpeechRecognition ||
      (window as unknown as WindowWithSpeechRecognition).webkitSpeechRecognition

    if (!SpeechRecognition && process.env.NEXT_PUBLIC_MOCK_SUPABASE === 'true') {
      // Mock class for browser E2E environments that do not support SpeechRecognition
      class MockSpeechRecognition implements SpeechRecognitionInstance {
        continuous = true
        interimResults = true
        lang = 'en-US'
        onresult: ((ev: SpeechRecognitionEvent) => void) | null = null
        onerror: ((ev: SpeechRecognitionErrorEvent) => void) | null = null
        onend: (() => void) | null = null
        start() {
          setTimeout(() => {
            if (this.onresult) {
              const event: SpeechRecognitionEvent = {
                resultIndex: 0,
                results: [
                  Object.assign([
                    { transcript: 'This is a mock response from SpeechRecognition', confidence: 0.99 }
                  ], { isFinal: true, length: 1 })
                ] as unknown as SpeechRecognitionResultList
              }
              this.onresult(event)
            }
          }, 100)
        }
        stop() {}
        abort() {}
      }
      SpeechRecognition = MockSpeechRecognition as unknown as new () => SpeechRecognitionInstance
    }

    if (!SpeechRecognition) {
      clientLogger.warn('SpeechRecognition API not supported in this browser.')
      return
    }

    const rec = new SpeechRecognition()
    rec.continuous = true
    rec.interimResults = true
    rec.lang = 'en-US'

    rec.onresult = (event: SpeechRecognitionEvent) => {
      let finalStr = ''
      let interimStr = ''

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        const result = event.results[i]
        if (result.isFinal) {
          finalStr += result[0].transcript
        } else {
          interimStr += result[0].transcript
        }
      }

      setTranscript((prev) => (prev + ' ' + finalStr).trim())
      setInterimTranscript(interimStr)
    }

    rec.onerror = (event: SpeechRecognitionErrorEvent) => {
      if (event.error !== 'no-speech') {
        clientLogger.error('Speech recognition error', event.error)
      }
      isListeningRef.current = false
    }

    rec.onend = () => {
      isListeningRef.current = false
      if (intendedListeningRef.current && !isMutedRef.current) {
        setTimeout(() => {
          if (intendedListeningRef.current && !isMutedRef.current && !isListeningRef.current && recognitionRef.current) {
            try {
              recognitionRef.current.start()
              isListeningRef.current = true
            } catch (err) {
              clientLogger.warn('Auto-restart recognition failed', err)
            }
          }
        }, 500) // Small delay to prevent tight loop on network failure
      }
    }

    recognitionRef.current = rec

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop()
        } catch (_) {}
      }
    }
  }, [])

  const startListening = useCallback(() => {
    intendedListeningRef.current = true
    setTranscript('')
    setInterimTranscript('')
    if (recognitionRef.current && !isMutedRef.current && !isListeningRef.current) {
      try {
        recognitionRef.current.start()
        isListeningRef.current = true
      } catch (err) {
        clientLogger.warn('Recognition start failed', err)
      }
    }
  }, [])

  const stopListening = useCallback(() => {
    intendedListeningRef.current = false
    if (recognitionRef.current && isListeningRef.current) {
      try {
        recognitionRef.current.stop()
        isListeningRef.current = false
      } catch (err) {
        clientLogger.warn('Recognition stop failed', err)
      }
    }
  }, [])

  const toggleMute = useCallback((shouldListen: boolean) => {
    setIsMuted((prev) => {
      const next = !prev
      isMutedRef.current = next
      if (next) {
        stopListening()
      } else if (shouldListen) {
        startListening()
      }
      return next
    })
  }, [startListening, stopListening])

  return {
    transcript,
    interimTranscript,
    isMuted,
    startListening,
    stopListening,
    toggleMute,
    setTranscript,
  }
}
export type UseVoiceRecorderReturn = ReturnType<typeof useVoiceRecorder>
