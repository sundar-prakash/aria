'use client'

import { useState, useEffect, useCallback } from 'react'
import { getSupabaseBrowserClient } from '@/lib/supabase/client'
import type { User } from '@supabase/supabase-js'

interface UseAuthReturn {
  /** Current authenticated user (null if not signed in) */
  user: User | null
  /** Whether the auth state is still loading */
  isLoading: boolean
  /** Sign out and clear session */
  signOut: () => Promise<void>
}

/**
 * Hook for managing Supabase auth state on the client.
 * Subscribes to auth changes and provides the current user.
 *
 * @returns Auth state and signOut method
 */
/**
 * Hook to manage Supabase user session state and profile data.
 */
export function useAuth(): UseAuthReturn {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const supabase = getSupabaseBrowserClient()

    // Get initial session
    supabase.auth.getUser().then(({ data: { user: currentUser } }) => {
      setUser(currentUser)
      setIsLoading(false)
    })

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      setIsLoading(false)
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  const signOut = useCallback(async () => {
    const supabase = getSupabaseBrowserClient()
    await supabase.auth.signOut()
    setUser(null)
  }, [])

  return { user, isLoading, signOut }
}
