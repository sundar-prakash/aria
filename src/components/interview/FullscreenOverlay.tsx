'use client'

import React from 'react'

interface FullscreenOverlayProps {
  isFullscreen: boolean
  enterFullscreen: () => Promise<void>
}

/**
 * Overlay shown when the interview session is not in fullscreen mode.
 */
export function FullscreenOverlay({
  isFullscreen,
  enterFullscreen,
}: FullscreenOverlayProps): React.JSX.Element | null {
  if (isFullscreen) return null

  return (
    <div className="absolute inset-0 z-50 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center space-y-6">
      <div className="text-5xl" aria-hidden="true">🖥️</div>
      <div>
        <h2 className="text-2xl font-bold text-white">Fullscreen Lock Required</h2>
        <p className="text-sm text-muted-foreground mt-2 max-w-sm">
          To guarantee proctoring rules, ARIA sessions run strictly in fullscreen.
        </p>
      </div>
      <button
        onClick={enterFullscreen}
        className="px-6 py-3 rounded-xl font-bold text-sm text-white bg-primary hover:bg-primary/95 transition-all shadow-lg shadow-primary/20"
      >
        Enter Simulation Room
      </button>
    </div>
  )
}
