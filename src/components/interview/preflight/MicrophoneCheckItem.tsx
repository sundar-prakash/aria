'use client'

import React from 'react'
import { cn } from '@/lib/utils/cn'

interface MicrophoneCheckItemProps {
  hasMic: boolean
  micConnected: boolean
  micLoading: boolean
  volumeLevel: number
  displayedPercentage: number
  checkMic: () => void
}

export function MicrophoneCheckItem({
  hasMic,
  micConnected,
  micLoading,
  volumeLevel,
  displayedPercentage,
  checkMic,
}: MicrophoneCheckItemProps): React.JSX.Element {
  return (
    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-4 rounded-xl bg-white/[0.02] border border-white/5 hover:border-white/10 transition-all">
      <div className="flex-1 space-y-1">
        <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
          <span aria-hidden="true">{hasMic ? '🟢' : micConnected ? '🟡' : '⚪'}</span> Microphone Input
        </h3>
        <p className="text-xs text-muted-foreground">Test your audio volume to avoid echoes.</p>

        {/* Audio level indicator */}
        {micConnected && (
          <div className="mt-3 flex items-center gap-2 w-48">
            <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 transition-all duration-75"
                style={{ width: `${volumeLevel}%` }}
              />
            </div>
            <span className="text-[10px] text-muted-foreground font-mono">{displayedPercentage}%</span>
          </div>
        )}
      </div>
      <button
        onClick={checkMic}
        disabled={micLoading}
        className={cn(
          'px-4 py-2 rounded-xl text-xs font-semibold transition-all flex-shrink-0',
          hasMic
            ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'
            : micConnected
            ? 'bg-amber-500/10 border border-amber-500/20 text-amber-400 animate-pulse'
            : 'bg-white/5 border border-white/10 text-foreground hover:bg-white/10'
        )}
      >
        {micLoading
          ? 'Connecting…'
          : hasMic
          ? '✓ Microphone Verified'
          : micConnected
          ? 'Speak to verify...'
          : 'Allow Microphone'}
      </button>
    </div>
  )
}
