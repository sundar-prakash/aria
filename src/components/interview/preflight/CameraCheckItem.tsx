'use client'

import React from 'react'
import { cn } from '@/lib/utils/cn'

interface CameraCheckItemProps {
  hasCamera: boolean
  cameraConnected: boolean
  cameraLoading: boolean
  isFaceDetectorLoaded: boolean
  isMockMode: boolean
  faceCount: number | null
  checkCamera: () => void
  videoPreviewRef: React.RefObject<HTMLVideoElement | null>
}

export function CameraCheckItem({
  hasCamera,
  cameraConnected,
  cameraLoading,
  isFaceDetectorLoaded,
  isMockMode,
  faceCount,
  checkCamera,
  videoPreviewRef,
}: CameraCheckItemProps): React.JSX.Element {
  return (
    <div className="flex flex-col gap-4 p-4 rounded-xl bg-white/[0.02] border border-white/5 hover:border-white/10 transition-all">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex-1 space-y-1">
          <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
            <span aria-hidden="true">{hasCamera ? '🟢' : '⚪'}</span> Camera Input
          </h3>
          <p className="text-xs text-muted-foreground font-sans">Enables facial detection and identity proctoring.</p>
        </div>
        <button
          onClick={checkCamera}
          disabled={cameraLoading}
          className={cn(
            'px-4 py-2 rounded-xl text-xs font-semibold transition-all flex-shrink-0 cursor-pointer',
            hasCamera
              ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'
              : 'bg-white/5 border border-white/10 text-foreground hover:bg-white/10'
          )}
        >
          {cameraLoading ? 'Connecting…' : hasCamera ? '✓ Camera Verified' : 'Allow Camera'}
        </button>
      </div>
      {cameraConnected && (
        <div className="space-y-3 mx-auto w-full md:w-80">
          <div className="relative aspect-video rounded-lg overflow-hidden border border-white/10 bg-black">
            <video
              ref={videoPreviewRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover scale-x-[-1]"
            />
            <div className="absolute bottom-2 right-2 text-[10px] bg-black/75 px-2 py-0.5 rounded text-white/90 font-mono flex items-center gap-1.5 shadow-md">
              <span className={cn(
                "w-1.5 h-1.5 rounded-full",
                isFaceDetectorLoaded ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500 animate-pulse'
              )} />
              {isFaceDetectorLoaded ? 'AI ACTIVE' : 'AI LOADING...'}
            </div>
          </div>
          
          {isFaceDetectorLoaded && !isMockMode && (
            <div className={cn(
              "p-2.5 rounded-lg text-xs font-semibold flex items-center justify-between border transition-all",
              faceCount === 1
                ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                : faceCount === 0 || faceCount === null
                ? "bg-rose-500/10 border-rose-500/20 text-rose-400 animate-pulse"
                : "bg-amber-500/10 border-amber-500/20 text-amber-400 animate-pulse"
            )}>
              <span>AI Face Verification:</span>
              <span className="font-bold">
                {faceCount === 1
                  ? "✓ Face Detected"
                  : faceCount === 0 || faceCount === null
                  ? "⚠️ No Face Detected"
                  : `⚠️ Multiple Faces (${faceCount})`}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
