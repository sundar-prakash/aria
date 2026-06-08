import 'server-only'

import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@/types/supabase'
import { DatabaseError } from '@/lib/errors'

export interface UserProfile {
  id: string
  full_name: string
  age: number | null
  gender: string | null
  phone: string | null
  linkedin_url: string | null
  github_url: string | null
  target_role: string | null
  career_status: string | null
  experience_level: string | null
  college_name: string | null
  college_year: string | null
  graduation_year: number | null
  current_company: string | null
  years_experience: number | null
  skills: string[] | null
  preferred_language: string | null
  gemini_api_key: string | null
  onboarding_step: number | null
  is_onboarded: boolean | null
  created_at: string | null
  updated_at: string | null
}

/**
 * Fetches the profile for a given user.
 *
 * @param supabase - Server Supabase client
 * @param userId - Authenticated user ID
 * @returns UserProfile or null
 */
export async function getUserProfile(
  supabase: SupabaseClient<Database>,
  userId: string,
): Promise<UserProfile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()

  if (error && error.code !== 'PGRST116') {
    throw new DatabaseError(error.message, { cause: error })
  }

  return data as UserProfile | null
}
