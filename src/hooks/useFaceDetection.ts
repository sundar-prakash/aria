import { useEffect, useState, useRef } from 'react'
import * as tf from '@tensorflow/tfjs-core'
import '@tensorflow/tfjs-backend-webgl'
import * as faceDetection from '@tensorflow-models/face-detection'
import { clientLogger } from '@/lib/client-logger'

export interface FaceDetectionOptions {
  videoRef: React.RefObject<HTMLVideoElement | null>
  enabled: boolean
  onViolation: (type: string, severity: 'warning' | 'critical', message: string) => void
  onFaceCheck?: (faces: faceDetection.Face[]) => void
}

/**
 * Initializes TensorFlow.js and creates the face detector.
 */
async function initializeDetector(): Promise<faceDetection.FaceDetector> {
  await tf.ready()
  const model = faceDetection.SupportedModels.MediaPipeFaceDetector
  return faceDetection.createDetector(model, { runtime: 'tfjs' })
}

/**
 * Analyzes detected faces and triggers anti-cheat violations if necessary.
 */
function checkFaces(
  faces: faceDetection.Face[],
  onViolation: (type: string, severity: 'warning' | 'critical', message: string) => void
) {
  if (faces.length === 0) {
    onViolation(
      'face_not_detected',
      'critical',
      'Face not detected! Please ensure you are visible to the camera.'
    )
  } else if (faces.length > 1) {
    onViolation(
      'multiple_faces',
      'critical',
      'Multiple faces detected! Only the candidate should be visible during the session.'
    )
  }
}

/**
 * Hook to perform face detection on a webcam stream.
 */
/**
 * Hook to initialize and manage MediaPipe face detection on a video stream.
 */
export function useFaceDetection({ videoRef, enabled, onViolation, onFaceCheck }: FaceDetectionOptions) {
  const [isLoaded, setIsLoaded] = useState(false)
  const detectorRef = useRef<faceDetection.FaceDetector | null>(null)

  useEffect(() => {
    let active = true

    if (process.env.NEXT_PUBLIC_MOCK_SUPABASE === 'true') {
      Promise.resolve().then(() => {
        if (active) {
          setIsLoaded(true)
        }
      })
      return () => {
        active = false
      }
    }

    const load = async () => {
      try {
        const detector = await initializeDetector()
        if (active) {
          detectorRef.current = detector
          setIsLoaded(true)
          clientLogger.info('Face detector initialized successfully')
        }
      } catch (err) {
        clientLogger.error('Failed to initialize face detector', err)
      }
    }

    load()

    return () => {
      active = false
      if (detectorRef.current) {
        detectorRef.current.dispose()
        detectorRef.current = null
      }
    }
  }, [])

  useEffect(() => {
    if (!enabled || !isLoaded || process.env.NEXT_PUBLIC_MOCK_SUPABASE === 'true') return

    const interval = setInterval(async () => {
      const video = videoRef.current
      const detector = detectorRef.current
      if (!video || !detector || video.readyState < 2) return

      try {
        const faces = await detector.estimateFaces(video)
        checkFaces(faces, onViolation)
        onFaceCheck?.(faces)
      } catch (err) {
        clientLogger.error('Error during face detection check', err)
      }
    }, 2000)

    return () => clearInterval(interval)
  }, [enabled, isLoaded, videoRef, onViolation, onFaceCheck])

  const verifyFace = async (): Promise<boolean> => {
    const video = videoRef.current
    const detector = detectorRef.current
    if (process.env.NEXT_PUBLIC_MOCK_SUPABASE === 'true') return true
    if (!video || !detector || video.readyState < 2) return false

    try {
      const faces = await detector.estimateFaces(video)
      return faces.length === 1
    } catch (err) {
      clientLogger.error('Error during manual face verification', err)
      return false
    }
  }

  return { isLoaded, verifyFace }
}
