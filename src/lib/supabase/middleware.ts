import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@/types/supabase'

/**
 * Creates a Supabase client for use in Next.js middleware.
 * Refreshes auth tokens and syncs cookies on every request.
 *
 * @param request - Incoming Next.js request
 * @returns Object with supabase client and the response to return
 */
import { createMockSupabaseClient } from './mock'

export function createSupabaseMiddlewareClient(request: NextRequest): {
  supabase: SupabaseClient<Database>
  supabaseResponse: NextResponse
} {
  let supabaseResponse = NextResponse.next({ request })

  if (process.env.NEXT_PUBLIC_MOCK_SUPABASE === 'true') {
    const isLoggedIn = request.cookies.get('mock-logged-in')?.value === 'true'
    const isOnboarded = request.cookies.get('mock-onboarded')?.value === 'true'
    const supabase = createMockSupabaseClient(isLoggedIn, isOnboarded) as unknown as SupabaseClient<Database>
    return { supabase, supabaseResponse }
  }

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          )
        },
      },
    },
  )

  return { supabase, supabaseResponse }
}
