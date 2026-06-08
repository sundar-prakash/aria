import 'server-only'

import { createServerClient } from '@supabase/ssr'
import type { SupabaseClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'
import type { Database } from '@/types/supabase'

import { createMockSupabaseClient } from './mock'

/**
 * Creates a Supabase server client scoped to the current request.
 * Uses cookies() from next/headers to read/write session cookies.
 * Use in Server Components, Route Handlers, and Server Actions.
 *
 * @returns Supabase server client instance
 */
export async function createSupabaseServerClient(): Promise<SupabaseClient<Database>> {
  if (process.env.NEXT_PUBLIC_MOCK_SUPABASE === 'true') {
    let isLoggedIn = false
    let isOnboarded = false
    try {
      const cookieStore = await cookies()
      isLoggedIn = cookieStore.get('mock-logged-in')?.value === 'true'
      isOnboarded = cookieStore.get('mock-onboarded')?.value === 'true'
    } catch {
      // ignore
    }
    return createMockSupabaseClient(isLoggedIn, isOnboarded) as unknown as SupabaseClient<Database>
  }
  const cookieStore = await cookies()

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            )
          } catch {
            // setAll called from a Server Component; middleware handles session refresh
          }
        },
      },
    },
  )
}

/**
 * Returns the authenticated user from the current session.
 * Returns null if not authenticated.
 *
 * @returns Supabase User or null
 */
export async function getServerUser() {
  const supabase = await createSupabaseServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  return user
}
