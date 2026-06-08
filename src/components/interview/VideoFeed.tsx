'use client'

import React, { useEffect, type RefObject, type MouseEventHandler } from 'react'

interface VideoFeedProps {
  pipRef: RefObject<HTMLDivElement | null>
  videoRef: RefObject<HTMLVideoElement | null>
  cameraStream: MediaStream | null
  pipPos: { x: number; y: number }
  onMouseDown: MouseEventHandler<HTMLDivElement>
  isFaceDetectorLoaded?: boolean
}

/**
 * Draggable floating Picture-in-Picture camera view for proctoring feedback.
 */
export function VideoFeed({
  pipRef,
  videoRef,
  cameraStream,
  pipPos,
  onMouseDown,
  isFaceDetectorLoaded,
}: VideoFeedProps): React.JSX.Element {

  useEffect(() => {
    if (videoRef.current && cameraStream) {
      videoRef.current.srcObject = cameraStream
    }
  }, [videoRef, cameraStream])

  return (
    <div
      ref={pipRef}
      onMouseDown={onMouseDown}
      className="absolute z-50 rounded-2xl bg-neutral-900 border border-white/10 shadow-2xl overflow-hidden cursor-move transition-all active:scale-95"
      style={{
        width: '160px',
        height: '120px',
        right: `${pipPos.x}px`,
        bottom: `${pipPos.y}px`,
      }}
      aria-label="Camera feedback. Click and drag to move."
    >
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="w-full h-full object-cover scale-x-[-1] pointer-events-none"
      />
      <div className="absolute bottom-1 right-2 text-[8px] bg-black/60 px-1.5 py-0.5 rounded text-white/80 pointer-events-none font-mono flex items-center gap-1">
        <span className={`w-1 h-1 rounded-full ${isFaceDetectorLoaded ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500 animate-pulse'}`} />
        {isFaceDetectorLoaded ? 'AI ACTIVE' : 'AI LOADING...'}
      </div>
    </div>
  )
}

