import { useCallback, useRef } from 'react'
import { toast } from 'sonner'
import { clientLogger } from '@/lib/client-logger'
import { useInterviewStore } from '@/stores/interview.store'

interface UseMediaRecorderProps {
  interviewId: string
  onViolation: (type: string, severity: 'warning' | 'critical', message: string) => void
}

/**
 * Custom hook to manage recording (screen sharing and mic audio) and uploading chunks.
 */
export function useMediaRecorder({ interviewId, onViolation }: UseMediaRecorderProps) {
  const screenStreamRef = useRef<MediaStream | null>(null)
  const micStreamRef = useRef<MediaStream | null>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop()
      } catch (err) {
        clientLogger.error('Failed to stop media recorder', err)
      }
      mediaRecorderRef.current = null
    }
    if (screenStreamRef.current) {
      screenStreamRef.current.getTracks().forEach((t) => t.stop())
      screenStreamRef.current = null
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((t) => t.stop())
      micStreamRef.current = null
    }
  }, [])

  const startRecording = useCallback(
    async (activeCameraStream: MediaStream) => {
      let screenStream = useInterviewStore.getState().preflightScreenStream
      if (!screenStream || !screenStream.active) {
        screenStream = await navigator.mediaDevices.getDisplayMedia({
          video: {
            displaySurface: 'monitor',
          },
        })
      }
      const screenTrack = screenStream.getVideoTracks()[0]
      const settings = screenTrack?.getSettings()
      if (settings && settings.displaySurface !== 'monitor') {
        screenStream.getTracks().forEach((t: MediaStreamTrack) => t.stop())
        toast.error('You must share your entire screen (not a window or tab) to proceed.')
        onViolation('fullscreen_exit', 'critical', 'Entire screen share is required!')
        throw new Error('Entire screen share is required!')
      }

      screenStreamRef.current = screenStream
      micStreamRef.current = activeCameraStream

      screenTrack.onended = () => {
        onViolation('fullscreen_exit', 'critical', 'Screen sharing was stopped!')
      }

      const recordingStream = new MediaStream([
        ...screenStream.getVideoTracks(),
        ...activeCameraStream.getAudioTracks(),
      ])

      const mediaRecorder = new MediaRecorder(recordingStream, {
        mimeType: 'video/webm;codecs=vp8,opus',
      })
      mediaRecorderRef.current = mediaRecorder

      let chunkCounter = 0
      mediaRecorder.ondataavailable = async (e) => {
        if (e.data && e.data.size > 0) {
          const chunkNum = chunkCounter++
          const formData = new FormData()
          formData.append('interviewId', interviewId)
          formData.append('chunkIndex', String(chunkNum))
          formData.append('file', e.data, `chunk-${String(chunkNum).padStart(3, '0')}.webm`)

          try {
            await fetch('/api/recordings/upload', { method: 'POST', body: formData })
          } catch (err) {
            clientLogger.error('Failed to upload recording chunk', err)
          }
        }
      }

      mediaRecorder.start(10000)
    },
    [interviewId, onViolation]
  )

  return {
    startRecording,
    stopRecording,
  }
}
export type UseMediaRecorderReturn = ReturnType<typeof useMediaRecorder>
