'use client'

import React, { useState } from 'react'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils/cn'

interface BillingClientProps {
  initialTier: string
}

/**
 * Client checkout workspace for billing upgrades.
 */
export function BillingClient({ initialTier }: BillingClientProps): React.JSX.Element {
  const router = useRouter()
  const [tier, setTier] = useState(initialTier)
  const [isLoading, setIsLoading] = useState(false)

  async function handleUpgrade() {
    setIsLoading(true)
    try {
      const res = await fetch('/api/billing/upgrade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      })

      if (!res.ok) throw new Error('Upgrade transaction failed')

      const data = await res.json()
      setTier(data.tier)
      toast.success('Stripe checkout simulation successful! Recruiter Plan activated.')
      router.refresh()
    } catch (err) {
      toast.error('Simulation checkout failed')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-8">
      {/* Current Subscription status */}
      <div className="glass-card p-6 border border-white/5 bg-gradient-to-r from-primary/5 to-transparent rounded-2xl flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <span className="text-xs text-muted-foreground uppercase font-bold tracking-wide">Account Subscription</span>
          <h2 className="text-2xl font-black text-white mt-1 capitalize">
            {tier === 'pro' ? 'Recruiter Team Plan' : 'Free Sandbox Plan'}
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            {tier === 'pro'
              ? 'Enjoy unlimited recruiter features, candidate tracking, and analytics sharing.'
              : 'Upgrade to recruit, track candidates, and share evaluations with team members.'}
          </p>
        </div>

        <div className="flex-shrink-0">
          <span className={cn(
            'px-3 py-1 text-xs rounded-full font-bold uppercase border tracking-wider',
            tier === 'pro'
              ? 'bg-primary/10 border-primary/20 text-primary'
              : 'bg-neutral-800 border-neutral-700 text-muted-foreground'
          )}>
            {tier === 'pro' ? 'Active' : 'Sandbox Mode'}
          </span>
        </div>
      </div>

      {/* Plans comparison cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Sandbox */}
        <div className="glass-card p-6 border border-white/5 bg-white/[0.005] flex flex-col justify-between h-80">
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-bold text-white">Sandbox Free</h3>
              <p className="text-xs text-muted-foreground mt-0.5">For personal training and practice sessions</p>
            </div>
            <div className="text-3xl font-black text-white">
              $0 <span className="text-sm font-normal text-muted-foreground">/ forever</span>
            </div>
            <ul className="space-y-2 text-xs text-muted-foreground list-inside list-disc">
              <li>Up to 5 simulations</li>
              <li>Basic AI feedback reports</li>
              <li>Standard resume parsing</li>
            </ul>
          </div>

          <button
            disabled
            className="w-full py-2.5 rounded-xl text-xs font-semibold bg-neutral-900 border border-neutral-800 text-muted-foreground cursor-not-allowed"
          >
            {tier === 'free' ? 'Current Plan' : 'Downgrade Unavailable'}
          </button>
        </div>

        {/* Recruiter Pro */}
        <div className="glass-card p-6 border border-primary/20 bg-primary/[0.01] flex flex-col justify-between h-80 relative overflow-hidden shadow-[0_0_50px_rgba(244,63,94,0.05)]">
          <div className="absolute top-3 right-3 bg-primary text-white text-[8px] font-black px-1.5 py-0.5 rounded-full uppercase tracking-wider shadow">
            Popular
          </div>

          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-bold text-white">Recruiter Team</h3>
              <p className="text-xs text-muted-foreground mt-0.5">For corporate recruiters and managers</p>
            </div>
            <div className="text-3xl font-black text-white">
              $49 <span className="text-sm font-normal text-muted-foreground">/ month</span>
            </div>
            <ul className="space-y-2 text-xs text-muted-foreground list-inside list-disc">
              <li>Unlimited simulations & evaluations</li>
              <li>Side-by-side resume ATS comparison</li>
              <li>Recruiter Team Portal & candidate sharing</li>
            </ul>
          </div>

          <button
            onClick={handleUpgrade}
            disabled={isLoading || tier === 'pro'}
            className={cn(
              'w-full py-2.5 rounded-xl text-xs font-semibold transition-all shadow-md',
              tier === 'pro'
                ? 'bg-neutral-900 border border-neutral-800 text-emerald-400 cursor-default'
                : 'bg-primary hover:bg-primary-hover text-white shadow-primary/20'
            )}
          >
            {isLoading ? 'Processing checkout...' : tier === 'pro' ? '✓ You are subscribed' : 'Upgrade to Recruiter Team'}
          </button>
        </div>
      </div>
    </div>
  )
}
