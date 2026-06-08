import { useState, useRef, useCallback } from 'react'
import { toast } from 'sonner'
import { clientLogger } from '@/lib/client-logger'
import { useInterviewStore } from '@/stores/interview.store'
import { useFaceDetection } from '@/hooks/useFaceDetection'

/**
 * Hook to manage camera preflight checks and face detection.
 */
export function useCameraCheck() {
  const [hasCamera, setHasCamera] = useState(false)
  const [cameraConnected, setCameraConnected] = useState(false)
  const [cameraLoading, setCameraLoading] = useState(false)
  const [faceCount, setFaceCount] = useState<number | null>(null)
  const [faceCheckViolation, setFaceCheckViolation] = useState<string | null>(null)

  const cameraStreamRef = useRef<MediaStream | null>(null)
  const videoPreviewRef = useRef<HTMLVideoElement | null>(null)

  const { isLoaded: isFaceDetectorLoaded } = useFaceDetection({
    videoRef: videoPreviewRef,
    enabled: cameraConnected,
    onViolation: (type, severity, message) => {
      setFaceCheckViolation(message)
      if (type === 'face_not_detected') {
        setFaceCount(0)
      } else if (type === 'multiple_faces') {
        setFaceCount(2)
      }
    },
    onFaceCheck: (faces) => {
      setFaceCount(faces.length)
      if (faces.length === 1) {
        setFaceCheckViolation(null)
      }
    }
  })

  const checkCamera = useCallback(async () => {
    setCameraLoading(true)
    setHasCamera(false)
    setCameraConnected(false)
    try {
      if (cameraStreamRef.current) {
        cameraStreamRef.current.getTracks().forEach((t) => t.stop())
      }

      const stream = await navigator.mediaDevices.getUserMedia({ video: true })
      cameraStreamRef.current = stream
      useInterviewStore.getState().setPreflightCameraStream(stream)
      setCameraConnected(true)
      setHasCamera(true)
      toast.success('Camera verified successfully!')

      setTimeout(() => {
        if (videoPreviewRef.current) {
          videoPreviewRef.current.srcObject = stream
        }
      }, 50)
    } catch (err: any) {
      if (err?.name === 'NotAllowedError') {
        clientLogger.warn('Camera access denied by user', err)
        toast.error('Camera access denied. Please check your browser permissions.')
      } else if (err?.name === 'NotFoundError') {
        clientLogger.warn('No camera device found', err)
        toast.error('No camera found. Please connect a camera.')
      } else {
        clientLogger.error('Camera access failed', err)
        toast.error('Failed to access camera. Please allow permission.')
      }
      setHasCamera(false)
      setCameraConnected(false)
    } finally {
      setCameraLoading(false)
    }
  }, [])

  return {
    hasCamera,
    cameraConnected,
    cameraLoading,
    faceCount,
    faceCheckViolation,
    isFaceDetectorLoaded,
    videoPreviewRef,
    checkCamera,
  }
}
