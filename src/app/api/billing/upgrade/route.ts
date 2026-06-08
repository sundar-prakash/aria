import 'server-only'

import { createSupabaseServerClient, getServerUser } from '@/lib/supabase/server'
import { errorResponse, AuthError, DatabaseError } from '@/lib/errors'
import { logger } from '@/lib/logger'

/**
 * POST /api/billing/upgrade
 * Simulates Stripe payment gateway callback and upgrades user to 'pro' tier.
 */
export async function POST(): Promise<Response> {
  try {
    const user = await getServerUser()
    if (!user) throw new AuthError('Unauthorized')

    const supabase = await createSupabaseServerClient()

    const { data: profile, error } = await supabase
      .from('profiles')
      .update({ tier: 'pro' })
      .eq('id', user.id)
      .select('id, tier')
      .single()

    if (error || !profile) {
      logger.error('Failed to simulate Stripe billing upgrade', { userId: user.id, error: error?.message })
      throw new DatabaseError('Upgrade database patch failed', { cause: error })
    }

    logger.info('User upgraded to PRO tier', { userId: user.id })
    return Response.json({ success: true, tier: profile.tier })
  } catch (error) {
    return errorResponse(error)
  }
}
