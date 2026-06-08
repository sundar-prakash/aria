'use client'

import { useMicCheck } from './preflight/useMicCheck'
import { useCameraCheck } from './preflight/useCameraCheck'
import { useScreenCheck } from './preflight/useScreenCheck'
import { useNetworkCheck } from './preflight/useNetworkCheck'

interface UsePreflightResult {
  hasMic: boolean
  micConnected: boolean
  hasScreen: boolean
  volumeLevel: number
  displayedPercentage: number
  micLoading: boolean
  screenLoading: boolean
  networkChecked: boolean
  networkLoading: boolean
  latency: number | null
  downloadSpeed: number | null
  hasCamera: boolean
  cameraConnected: boolean
  cameraLoading: boolean
  faceCount: number | null
  faceCheckViolation: string | null
  isFaceDetectorLoaded: boolean
  isConnectionTooSlow: boolean
  isMockMode: boolean
  isReady: boolean
  videoPreviewRef: React.RefObject<HTMLVideoElement | null>
  checkMic: () => Promise<void>
  checkScreen: () => Promise<void>
  checkNetwork: () => Promise<void>
  checkCamera: () => Promise<void>
}

/**
 * Main hook that orchestrates all preflight checks before an interview begins.
 */
export function usePreflight(): UsePreflightResult {
  const { hasMic, micConnected, micLoading, volumeLevel, displayedPercentage, checkMic } = useMicCheck()
  const { hasCamera, cameraConnected, cameraLoading, faceCount, faceCheckViolation, isFaceDetectorLoaded, videoPreviewRef, checkCamera } = useCameraCheck()
  const { hasScreen, screenLoading, checkScreen } = useScreenCheck()
  const { networkChecked, networkLoading, latency, downloadSpeed, checkNetwork } = useNetworkCheck()

  const isConnectionTooSlow = networkChecked && latency !== null && downloadSpeed !== null && (latency > 1000 || downloadSpeed < 0.2)
  const isMockMode = process.env.NEXT_PUBLIC_MOCK_SUPABASE === 'true'
  const isReady = hasMic && hasScreen && hasCamera && networkChecked && !isConnectionTooSlow && (isMockMode || faceCount === 1)

  return {
    hasMic,
    micConnected,
    hasScreen,
    volumeLevel,
    displayedPercentage,
    micLoading,
    screenLoading,
    networkChecked,
    networkLoading,
    latency,
    downloadSpeed,
    hasCamera,
    cameraConnected,
    cameraLoading,
    faceCount,
    faceCheckViolation,
    isFaceDetectorLoaded,
    isConnectionTooSlow,
    isMockMode,
    isReady,
    videoPreviewRef,
    checkMic,
    checkScreen,
    checkNetwork,
    checkCamera,
  }
}
