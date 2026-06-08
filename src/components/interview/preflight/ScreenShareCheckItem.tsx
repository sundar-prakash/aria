'use client'

import React from 'react'
import { cn } from '@/lib/utils/cn'

interface ScreenShareCheckItemProps {
  hasScreen: boolean
  screenLoading: boolean
  checkScreen: () => void
}

export function ScreenShareCheckItem({
  hasScreen,
  screenLoading,
  checkScreen,
}: ScreenShareCheckItemProps): React.JSX.Element {
  return (
    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-4 rounded-xl bg-white/[0.02] border border-white/5 hover:border-white/10 transition-all">
      <div className="flex-1 space-y-1">
        <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
          <span aria-hidden="true">{hasScreen ? '🟢' : '⚪'}</span> Screen Proctoring
        </h3>
        <p className="text-xs text-muted-foreground">Allows proctoring and screenshot validation.</p>
      </div>
      <button
        onClick={checkScreen}
        disabled={screenLoading}
        className={cn(
          'px-4 py-2 rounded-xl text-xs font-semibold transition-all flex-shrink-0',
          hasScreen
            ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'
            : 'bg-white/5 border border-white/10 text-foreground hover:bg-white/10'
        )}
      >
        {screenLoading ? 'Connecting…' : hasScreen ? '✓ Screen Sharing Approved' : 'Share Screen'}
      </button>
    </div>
  )
}
