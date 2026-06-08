import { useState, useRef, useEffect, useCallback } from 'react'
import { toast } from 'sonner'
import { clientLogger } from '@/lib/client-logger'
import { useInterviewStore } from '@/stores/interview.store'

/**
 * Hook to manage microphone preflight checks and volume metering.
 */
export function useMicCheck() {
  const [hasMic, setHasMic] = useState(false)
  const [micConnected, setMicConnected] = useState(false)
  const [micLoading, setMicLoading] = useState(false)
  const [volumeLevel, setVolumeLevel] = useState(0)
  const [displayedPercentage, setDisplayedPercentage] = useState(0)

  const micStreamRef = useRef<MediaStream | null>(null)
  const audioCtxRef = useRef<AudioContext | null>(null)
  const micVerifiedRef = useRef<boolean>(false)
  const lastUpdateRef = useRef<number>(0)

  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        audioCtxRef.current.close()
      }
    }
  }, [])

  const checkMic = useCallback(async () => {
    setMicLoading(true)
    micVerifiedRef.current = false
    setHasMic(false)
    setMicConnected(false)
    try {
      if (micStreamRef.current) {
        micStreamRef.current.getTracks().forEach((t) => t.stop())
      }
      if (audioCtxRef.current) {
        audioCtxRef.current.close()
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      micStreamRef.current = stream
      useInterviewStore.getState().setPreflightMicStream(stream)
      setMicConnected(true)
      lastUpdateRef.current = Date.now()

      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (AudioCtx) {
        const audioCtx = new AudioCtx()
        audioCtxRef.current = audioCtx
        const source = audioCtx.createMediaStreamSource(stream)
        const analyser = audioCtx.createAnalyser()
        analyser.fftSize = 256
        source.connect(analyser)

        const bufferLength = analyser.frequencyBinCount
        const dataArray = new Uint8Array(bufferLength)

        const updateMeter = () => {
          if (!micStreamRef.current || micStreamRef.current.getTracks()[0]?.readyState === 'ended') return
          analyser.getByteFrequencyData(dataArray)
          let sum = 0
          for (let i = 0; i < bufferLength; i++) {
            sum += dataArray[i]
          }
          const avg = sum / bufferLength
          const newLevel = Math.min(100, Math.round((avg / 128) * 100))
          setVolumeLevel(newLevel)

          if (newLevel > 5 && !micVerifiedRef.current) {
            micVerifiedRef.current = true
            setHasMic(true)
            toast.success('Microphone verified successfully!')
          }

          const now = Date.now()
          if (now - lastUpdateRef.current >= 1000) {
            setDisplayedPercentage(newLevel)
            lastUpdateRef.current = now
          }

          requestAnimationFrame(updateMeter)
        }
        updateMeter()
      }
    } catch (err: any) {
      if (err?.name === 'NotAllowedError') {
        clientLogger.warn('Mic access denied by user', err)
        toast.error('Microphone access denied. Please check your browser permissions.')
      } else if (err?.name === 'NotFoundError') {
        clientLogger.warn('No mic device found', err)
        toast.error('No microphone found. Please connect a microphone.')
      } else {
        clientLogger.error('Mic access failed', err)
        toast.error('Failed to access microphone. Please check permissions.')
      }
      setHasMic(false)
      setMicConnected(false)
    } finally {
      setMicLoading(false)
    }
  }, [])

  return {
    hasMic,
    micConnected,
    micLoading,
    volumeLevel,
    displayedPercentage,
    checkMic,
  }
}
