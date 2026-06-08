'use client'

import React from 'react'
import { cn } from '@/lib/utils/cn'

interface NetworkCheckItemProps {
  networkChecked: boolean
  networkLoading: boolean
  latency: number | null
  downloadSpeed: number | null
  isConnectionTooSlow: boolean
  checkNetwork: () => void
}

export function NetworkCheckItem({
  networkChecked,
  networkLoading,
  latency,
  downloadSpeed,
  isConnectionTooSlow,
  checkNetwork,
}: NetworkCheckItemProps): React.JSX.Element {
  return (
    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-4 rounded-xl bg-white/[0.02] border border-white/5 hover:border-white/10 transition-all">
      <div className="flex-1 space-y-1">
        <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
          <span aria-hidden="true">
            {networkLoading ? '🟡' : networkChecked ? (isConnectionTooSlow ? '🔴' : '🟢') : '⚪'}
          </span>{' '}
          Network Connectivity
        </h3>
        <p className="text-xs text-muted-foreground font-sans">
          Verifies speed and latency to ensure reliable voice translation.
        </p>

        {/* Speed/Latency results */}
        {networkChecked && latency !== null && downloadSpeed !== null && (
          <div className="mt-3 flex items-center gap-4 text-xs font-mono">
            <span className="flex items-center gap-1">
              Latency:{' '}
              <strong
                className={cn(
                  latency < 250 ? 'text-emerald-400' : latency < 500 ? 'text-amber-400' : 'text-rose-400'
                )}
              >
                {latency} ms
              </strong>
            </span>
            <span className="flex items-center gap-1">
              Speed:{' '}
              <strong
                className={cn(
                  downloadSpeed > 1.5 ? 'text-emerald-400' : downloadSpeed > 0.5 ? 'text-amber-400' : 'text-rose-400'
                )}
              >
                {downloadSpeed} Mbps
              </strong>
            </span>
            {isConnectionTooSlow && (
              <span className="text-rose-400 font-bold animate-pulse">(Extremely Slow)</span>
            )}
          </div>
        )}
      </div>
      <button
        onClick={checkNetwork}
        disabled={networkLoading}
        className={cn(
          'px-4 py-2 rounded-xl text-xs font-semibold transition-all flex-shrink-0 cursor-pointer',
          networkChecked && !isConnectionTooSlow
            ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'
            : isConnectionTooSlow
            ? 'bg-rose-500/10 border border-rose-500/20 text-rose-400'
            : 'bg-white/5 border border-white/10 text-foreground hover:bg-white/10'
        )}
      >
        {networkLoading
          ? 'Checking…'
          : networkChecked
          ? isConnectionTooSlow ? 'Retest Connection' : '✓ Network Verified'
          : 'Test Connection'}
      </button>
    </div>
  )
}
