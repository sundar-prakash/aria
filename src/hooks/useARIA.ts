import { useState, useCallback, useRef, useEffect } from 'react'
import { clientLogger } from '@/lib/client-logger'

/**
 * Custom hook to control ARIA's voice output (Text-to-Speech)
 * using API routes and SpeechSynthesis fallback.
 */
const ttsCache = new Map<string, string>()

/**
 * Hook to manage ARIA's Text-to-Speech (TTS) capabilities using Gemini or Web Speech API fallback.
 */
export function useARIA() {
  const [isAriaSpeaking, setIsAriaSpeaking] = useState(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const currentUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null)

  const stopAllSpeech = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current = null
    }
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel()
    }
    setIsAriaSpeaking(false)
  }, [])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause()
      }
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel()
      }
    }
  }, [])

  // Call Backend TTS API
  const fetchTTSAudio = useCallback(async (text: string): Promise<string | null> => {
    if (ttsCache.has(text)) {
      return ttsCache.get(text)!
    }

    const res = await fetch('/api/ai/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    })
    if (!res.ok) return null

    const contentType = res.headers.get('Content-Type') || ''
    if (contentType.includes('audio')) {
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      ttsCache.set(text, url)
      return url
    }
    return null
  }, [])

  // Play audio url
  const playAudioFile = useCallback((url: string): Promise<void> => {
    return new Promise<void>((resolve, reject) => {
      const audio = new Audio(url)
      audioRef.current = audio
      audio.onended = () => {
        setIsAriaSpeaking(false)
        resolve()
      }
      audio.onerror = (e) => {
        setIsAriaSpeaking(false)
        reject(e)
      }
      audio.play().catch(reject)
    })
  }, [])

  // Fallback: Browser native SpeechSynthesis
  const speakSpeechSynthesisFallback = useCallback((text: string): Promise<void> => {
    return new Promise<void>((resolve) => {
      if (typeof window === 'undefined' || !window.speechSynthesis) {
        setIsAriaSpeaking(false)
        resolve()
        return
      }

      const utterance = new SpeechSynthesisUtterance(text)
      currentUtteranceRef.current = utterance

      const voices = window.speechSynthesis.getVoices()
      const preferredVoice = voices.find(
        (v) => v.lang.startsWith('en-IN') || v.lang.startsWith('en-US') || v.lang.startsWith('en-'),
      )
      if (preferredVoice) utterance.voice = preferredVoice

      utterance.rate = 0.9
      utterance.pitch = 1.0

      utterance.onend = () => {
        setIsAriaSpeaking(false)
        resolve()
      }
      utterance.onerror = () => {
        setIsAriaSpeaking(false)
        resolve()
      }

      window.speechSynthesis.speak(utterance)
    })
  }, [])

  const speakText = useCallback(async (text: string): Promise<void> => {
    stopAllSpeech()
    setIsAriaSpeaking(true)

    if (process.env.NEXT_PUBLIC_MOCK_SUPABASE === 'true') {
      setIsAriaSpeaking(false)
      return
    }

    try {
      const audioUrl = await fetchTTSAudio(text)
      if (audioUrl) {
        await playAudioFile(audioUrl)
        return
      }
    } catch (err) {
      clientLogger.warn('Backend TTS failed, using browser synthesis fallback', err)
    }

    await speakSpeechSynthesisFallback(text)
  }, [stopAllSpeech, fetchTTSAudio, playAudioFile, speakSpeechSynthesisFallback])

  return {
    isAriaSpeaking,
    speakText,
    stopAllSpeech,
  }
}
export type UseARIAReturn = ReturnType<typeof useARIA>
