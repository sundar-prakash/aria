'use client'

import React, { useState } from 'react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils/cn'

interface ShareButtonProps {
  interviewId: string
  initialIsShared: boolean
}

/**
 * Interactive toggle and copy button for sharing performance reports.
 */
export function ShareButton({ interviewId, initialIsShared }: ShareButtonProps): React.JSX.Element {
  const [isShared, setIsShared] = useState(initialIsShared)
  const [isLoading, setIsLoading] = useState(false)
  const [copied, setCopied] = useState(false)

  async function toggleShare() {
    setIsLoading(true)
    try {
      const nextSharedState = !isShared
      const res = await fetch(`/api/interviews/${interviewId}/share`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isShared: nextSharedState }),
      })

      if (!res.ok) throw new Error('Failed to update share status')

      const data = await res.json()
      setIsShared(data.isShared)
      toast.success(
        data.isShared
          ? 'Interview report is now public! Copy the link to share.'
          : 'Interview report is now private.'
      )
    } catch (err) {
      toast.error('Could not update sharing status')
    } finally {
      setIsLoading(false)
    }
  }

  function copyLink() {
    const shareUrl = `${window.location.origin}/share/interview/${interviewId}`
    navigator.clipboard.writeText(shareUrl)
    setCopied(true)
    toast.success('Share link copied to clipboard!')
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="glass-card p-5 border border-white/5 bg-white/[0.01] flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div className="space-y-1">
        <h2 className="text-sm font-bold text-white flex items-center gap-2">
          <span>🔗</span> Public Sharing
        </h2>
        <p className="text-xs text-muted-foreground">
          Enable sharing to let recruiters, peers, or team managers review your feedback report.
        </p>
      </div>

      <div className="flex items-center gap-3 self-start md:self-center">
        <button
          onClick={toggleShare}
          disabled={isLoading}
          className={cn(
            'px-4 py-2 rounded-xl text-xs font-semibold transition-all border',
            isShared
              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20'
              : 'bg-white/5 border-white/10 text-muted-foreground hover:bg-white/10'
          )}
        >
          {isLoading ? 'Updating…' : isShared ? '✓ Sharing Enabled' : 'Enable Sharing'}
        </button>

        {isShared && (
          <button
            onClick={copyLink}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-primary hover:bg-primary-hover text-white transition-all shadow-md shadow-primary/20"
          >
            {copied ? 'Copied!' : 'Copy Share Link'}
          </button>
        )}
      </div>
    </div>
  )
}
