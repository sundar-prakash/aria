import { create } from 'zustand'
import type { UserProfile } from '@/types/user'

interface UserStoreState {
  /** Cached user profile (null = not loaded) */
  profile: UserProfile | null
  /** Whether the profile is currently loading */
  isLoading: boolean

  // Actions
  /** Set user profile from server data */
  setProfile: (profile: UserProfile) => void
  /** Clear cached profile (on sign out) */
  clearProfile: () => void
  /** Mark loading state */
  setLoading: (loading: boolean) => void
}

/**
 * Zustand store for caching authenticated user profile on the client.
 * Prevents redundant API calls across client components.
 */
export const useUserStore = create<UserStoreState>((set) => ({
  profile: null,
  isLoading: false,

  setProfile: (profile) => set({ profile, isLoading: false }),
  clearProfile: () => set({ profile: null, isLoading: false }),
  setLoading: (loading) => set({ isLoading: loading }),
}))
