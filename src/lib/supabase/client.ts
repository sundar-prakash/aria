'use client'

import { createBrowserClient } from '@supabase/ssr'
import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@/types/supabase'

let client: SupabaseClient<Database> | null = null

/**
 * Returns the singleton Supabase browser client.
 * Safe to call multiple times — always returns the same instance.
 * Use ONLY in Client Components.
 *
 * @returns Supabase browser client
 */
import { createMockSupabaseClient } from './mock'

export function getSupabaseBrowserClient(): SupabaseClient<Database> {
  if (process.env.NEXT_PUBLIC_MOCK_SUPABASE === 'true') {
    const isLoggedIn = typeof document !== 'undefined' && document.cookie.includes('mock-logged-in=true')
    const isOnboarded = typeof document !== 'undefined' && document.cookie.includes('mock-onboarded=true')
    return createMockSupabaseClient(isLoggedIn, isOnboarded) as unknown as SupabaseClient<Database>
  }
  if (!client) {
    client = createBrowserClient<Database>(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    )
  }
  return client
}
