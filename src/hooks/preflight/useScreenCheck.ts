import { useState, useCallback } from 'react'
import { toast } from 'sonner'
import { clientLogger } from '@/lib/client-logger'
import { useInterviewStore } from '@/stores/interview.store'

/**
 * Hook to manage screen sharing preflight checks.
 */
export function useScreenCheck() {
  const [hasScreen, setHasScreen] = useState(false)
  const [screenLoading, setScreenLoading] = useState(false)

  const checkScreen = useCallback(async () => {
    setScreenLoading(true)
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          displaySurface: 'monitor',
        },
      })
      const track = stream.getVideoTracks()[0]
      const settings = track?.getSettings()
      if (settings && settings.displaySurface !== 'monitor') {
        stream.getTracks().forEach((t) => t.stop())
        toast.error('You must share your entire screen (not a window or tab) to proceed.')
        setHasScreen(false)
        return
      }

      useInterviewStore.getState().setPreflightScreenStream(stream)
      setHasScreen(true)

      if (track) {
        track.onended = () => {
          setHasScreen(false)
          useInterviewStore.getState().setPreflightScreenStream(null)
          toast.error('Screen sharing was stopped!')
        }
      }
    } catch (err: any) {
      if (err?.name === 'NotAllowedError') {
        clientLogger.warn('Screen sharing access cancelled by user', err)
      } else if (err?.name === 'NotFoundError') {
        clientLogger.warn('No screen sharing device found', err)
        toast.error('No screen to share found.')
      } else {
        clientLogger.error('Screen sharing access failed', err)
        toast.error('Failed to access screen sharing.')
      }
      setHasScreen(false)
    } finally {
      setScreenLoading(false)
    }
  }, [])

  return {
    hasScreen,
    screenLoading,
    checkScreen,
  }
}
