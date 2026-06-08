import { type NextRequest, NextResponse } from 'next/server'
import { createSupabaseMiddlewareClient } from '@/lib/supabase/middleware'

/** Routes requiring authentication */
const PROTECTED_PREFIXES = ['/dashboard', '/interview', '/onboarding']
/** Routes only accessible when NOT authenticated */
const AUTH_ONLY_PATHS = ['/login', '/signup', '/forgot-password']

/**
 * Next.js Middleware for checking session state, refreshing tokens,
 * and performing route-level authentication guards.
 */
export async function middleware(request: NextRequest): Promise<NextResponse> {
  const { supabase, supabaseResponse } = createSupabaseMiddlewareClient(request)
  const pathname = request.nextUrl.pathname

  // Refresh session — MUST call getUser() not getSession() per Supabase SSR docs
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const isProtected = PROTECTED_PREFIXES.some((p) => pathname.startsWith(p))
  const isAuthOnly = AUTH_ONLY_PATHS.some((p) => pathname.startsWith(p))

  // Redirect unauthenticated users away from protected routes
  if (isProtected && !user) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    url.searchParams.set('redirectTo', pathname)
    return NextResponse.redirect(url)
  }

  // Redirect authenticated users away from auth pages
  if (isAuthOnly && user) {
    const url = request.nextUrl.clone()
    url.pathname = '/dashboard'
    return NextResponse.redirect(url)
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    // Run on all paths except static files and Next.js internals
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
