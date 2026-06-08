import { useState, useEffect } from 'react'
import { clientLogger } from '@/lib/client-logger'
import { useInterviewStore } from '@/stores/interview.store'

interface UseInterviewMediaProps {
  videoRef: React.RefObject<HTMLVideoElement | null>
  stopRecording: () => void
}

/**
 * Hook to initialize and manage webcam and microphone streams during an interview.
 */
export function useInterviewMedia({ videoRef, stopRecording }: UseInterviewMediaProps) {
  const [micStream, setMicStream] = useState<MediaStream | null>(null)
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null)

  useEffect(() => {
    let activeStream: MediaStream | null = null
    let activeCameraStream: MediaStream | null = null

    async function startMedia() {
      const storeState = useInterviewStore.getState()
      
      if (storeState.preflightMicStream && storeState.preflightMicStream.active) {
        setMicStream(storeState.preflightMicStream)
        activeStream = storeState.preflightMicStream
      } else {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({
            audio: true,
          })
          setMicStream(stream)
          activeStream = stream
        } catch (err) {
          clientLogger.error('Proctoring mic stream failed', err)
        }
      }

      if (storeState.preflightCameraStream && storeState.preflightCameraStream.active) {
        setCameraStream(storeState.preflightCameraStream)
        activeCameraStream = storeState.preflightCameraStream
        if (videoRef.current) {
          videoRef.current.srcObject = storeState.preflightCameraStream
        }
      } else {
        try {
          const camStream = await navigator.mediaDevices.getUserMedia({
            video: { width: 320, height: 240, facingMode: 'user' },
          })
          setCameraStream(camStream)
          activeCameraStream = camStream
          if (videoRef.current) {
            videoRef.current.srcObject = camStream
          }
        } catch (err) {
          clientLogger.error('Proctoring camera stream failed', err)
        }
      }
    }

    startMedia()

    return () => {
      stopRecording()
      // We don't forcefully stop the tracks here anymore to prevent React Strict Mode 
      // from killing the preflight streams on development re-renders. 
      // They will be stopped by stopRecording when the interview actually completes.
    }
  }, [stopRecording, videoRef])

  return { micStream, cameraStream, setMicStream }
}
