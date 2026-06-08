'use client'

import React from 'react'

interface AntiCheatMonitorProps {
  criticalCheat: boolean
  isFullscreen: boolean
  message?: string | null
  cameraStream?: MediaStream | null
  videoRef: React.RefObject<HTMLVideoElement | null>
  onResume: () => void
}

/**
 * Overlay shown when a security violation (tab switch or fullscreen exit) occurs.
 */
export function AntiCheatMonitor({
  criticalCheat,
  isFullscreen,
  message,
  cameraStream,
  videoRef,
  onResume,
}: AntiCheatMonitorProps): React.JSX.Element | null {
  React.useEffect(() => {
    if (videoRef.current && cameraStream) {
      videoRef.current.srcObject = cameraStream
    }
  }, [cameraStream, criticalCheat, videoRef])

  if (!criticalCheat || !isFullscreen) return null

  const isFaceViolation = message?.toLowerCase().includes('face')

  return (
    <div className="absolute inset-0 z-40 bg-neutral-950/95 backdrop-blur-lg flex flex-col items-center justify-center p-6 text-center space-y-6">
      <div className="text-5xl" aria-hidden="true">🚨</div>
      <div>
        <h2 className="text-2xl font-bold text-red-500">Security Warning</h2>
        <p className="text-sm text-muted-foreground mt-2 max-w-sm">
          {message || 'Tab switch or exit detected. Live transcription has been paused. Please re-verify.'}
        </p>
      </div>

      {isFaceViolation && cameraStream && (
        <div className="w-64 h-48 rounded-xl overflow-hidden border border-white/20 shadow-2xl relative">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover scale-x-[-1]"
          />
        </div>
      )}

      <button
        onClick={onResume}
        className="px-5 py-2.5 rounded-xl font-semibold text-xs text-white bg-white/10 hover:bg-white/15 border border-white/10 transition-all cursor-pointer"
      >
        Resume Interview Loop
      </button>
    </div>
  )
}
