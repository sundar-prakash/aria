'use client'

import React, { useState } from 'react'
import { toast } from 'sonner'
import { formatDate } from '@/lib/utils/formatting'
import { cn } from '@/lib/utils/cn'

interface TrackedShare {
  id: string
  candidate_name: string
  created_at: string
  interview_id: string
  overall_score?: number | null
  hire_recommendation?: string | null
  interviews?: {
    target_role: string
    interview_type: string
    difficulty: string
  } | null
}

interface TeamPortalClientProps {
  initialShares: TrackedShare[]
}

/**
 * Interactive workspace for recruiters to monitor candidate shared reports.
 */
export function TeamPortalClient({ initialShares }: TeamPortalClientProps): React.JSX.Element {
  const [shares, setShares] = useState<TrackedShare[]>(initialShares)
  const [candidateName, setCandidateName] = useState('')
  const [interviewId, setInterviewId] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleAddCandidate(e: React.FormEvent) {
    e.preventDefault()
    if (!candidateName.trim() || !interviewId.trim()) {
      toast.error('Please enter both candidate name and interview ID')
      return
    }

    setIsSubmitting(true)
    try {
      const res = await fetch('/api/team/shares', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ interviewId: interviewId.trim(), candidateName: candidateName.trim() }),
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || 'Failed to track candidate')
      }

      setShares((prev) => [data.share, ...prev])
      setCandidateName('')
      setInterviewId('')
      toast.success(`Candidate ${data.share.candidate_name} added successfully!`)
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Error tracking candidate.'
      toast.error(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-8">
      {/* Track Candidate Form */}
      <form onSubmit={handleAddCandidate} className="glass-card p-6 border border-white/5 bg-white/[0.005] rounded-2xl space-y-4">
        <h2 className="text-sm font-bold text-white uppercase tracking-wider">Track New Candidate</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="cand-name" className="text-xs text-muted-foreground font-semibold">Candidate Name</label>
            <input
              id="cand-name"
              type="text"
              placeholder="e.g. John Doe"
              value={candidateName}
              onChange={(e) => setCandidateName(e.target.value)}
              className="w-full bg-neutral-900 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-primary"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="cand-id" className="text-xs text-muted-foreground font-semibold">Shared Interview ID</label>
            <input
              id="cand-id"
              type="text"
              placeholder="UUID (e.g. c3f4...)"
              value={interviewId}
              onChange={(e) => setInterviewId(e.target.value)}
              className="w-full bg-neutral-900 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-primary"
            />
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-primary hover:bg-primary-hover text-white text-xs font-semibold py-3 rounded-xl transition-all shadow-md shadow-primary/25 disabled:bg-neutral-800 disabled:text-muted-foreground"
            >
              {isSubmitting ? 'Tracking...' : 'Track Candidate'}
            </button>
          </div>
        </div>
      </form>

      {/* Candidate Tracking Dashboard */}
      <div className="space-y-4">
        <h2 className="text-sm font-bold text-white uppercase tracking-wider">Monitored Candidates ({shares.length})</h2>
        
        {shares.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {shares.map((share) => (
              <div
                key={share.id}
                className="glass-card p-5 border border-white/5 bg-white/[0.005] rounded-2xl flex flex-col justify-between gap-4 hover:border-white/10 transition-all"
              >
                <div className="flex justify-between items-start gap-4">
                  <div>
                    <h3 className="text-lg font-bold text-white">{share.candidate_name}</h3>
                    <p className="text-xs text-muted-foreground capitalize mt-0.5">
                      {share.interviews?.target_role || 'Custom Role'} · {share.interviews?.difficulty || 'Mid'}
                    </p>
                    <p className="text-[10px] text-muted-foreground/60 mt-1">Tracked {formatDate(share.created_at)}</p>
                  </div>

                  <div className="text-right flex flex-col items-end gap-1.5">
                    {share.overall_score !== undefined && share.overall_score !== null ? (
                      <span className="text-lg font-black text-primary">{share.overall_score}%</span>
                    ) : (
                      <span className="text-xs text-muted-foreground italic">Pending</span>
                    )}

                    {share.hire_recommendation && (
                      <span className={cn(
                        'text-[8px] font-black uppercase px-2 py-0.5 rounded border tracking-wider',
                        share.hire_recommendation === 'yes'
                          ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                          : share.hire_recommendation === 'no'
                            ? 'bg-red-500/10 border-red-500/20 text-red-400'
                            : 'bg-amber-500/10 border-amber-500/20 text-amber-400'
                      )}>
                        {share.hire_recommendation === 'yes' ? 'Hire' : share.hire_recommendation === 'maybe' ? 'Maybe' : 'No Hire'}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex justify-end pt-3 border-t border-white/5">
                  <a
                    href={`/share/interview/${share.interview_id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-bold text-primary hover:text-primary-hover transition-colors flex items-center gap-1.5"
                  >
                    View Report Page ↗
                  </a>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="glass-card p-12 text-center border border-white/5 text-muted-foreground text-sm rounded-2xl">
            No candidates are currently monitored. Add a candidate using their shared report ID above.
          </div>
        )}
      </div>
    </div>
  )
}
