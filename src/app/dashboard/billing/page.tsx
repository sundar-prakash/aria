import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getServerUser } from '@/lib/supabase/server'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { BillingClient } from '@/components/billing/BillingClient'
import { ROUTES } from '@/constants/routes'

export const metadata: Metadata = {
  title: 'Billing & Subscriptions | ARIA',
  robots: { index: false, follow: false },
}

/**
 * Subscription billing page.
 */
export default async function BillingPage(): Promise<React.JSX.Element> {
  const user = await getServerUser()
  if (!user) {
    redirect(ROUTES.LOGIN)
  }

  const supabase = await createSupabaseServerClient()
  const { data: profile } = await supabase
    .from('profiles')
    .select('tier')
    .eq('id', user.id)
    .single()

  const currentTier = profile?.tier ?? 'free'

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Billing Management</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Review, upgrade, and monitor subscription details for your ARIA simulations and candidate checks.
        </p>
      </div>

      <BillingClient initialTier={currentTier} />
    </div>
  )
}
