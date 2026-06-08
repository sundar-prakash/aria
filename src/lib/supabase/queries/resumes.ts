import 'server-only'


import { DatabaseError } from '@/lib/errors'
import type { Resume } from '@/types/resume'
import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@/types/supabase'

/**
 * Fetches the active resume for a given user.
 *
 * @param supabase - Server Supabase client
 * @param userId - Authenticated user ID (always derive server-side)
 * @returns Active Resume or null
 */
export async function getActiveResume(
  supabase: SupabaseClient<Database>,
  userId: string,
): Promise<Resume | null> {
  const { data, error } = await supabase
    .from('resumes')
    .select('*')
    .eq('user_id', userId)
    .eq('is_active', true)
    .order('created_at', { ascending: false })
    .limit(1)
    .single()

  if (error && error.code !== 'PGRST116') {
    throw new DatabaseError(error.message, { cause: error })
  }

  return data as Resume | null
}

/**
 * Fetches all resumes for a user, ordered by created_at descending.
 *
 * @param supabase - Server Supabase client
 * @param userId - Authenticated user ID
 * @returns Array of Resume objects
 */
export async function getUserResumes(
  supabase: SupabaseClient<Database>,
  userId: string,
): Promise<Resume[]> {
  const { data, error } = await supabase
    .from('resumes')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) throw new DatabaseError(error.message, { cause: error })
  return (data ?? []) as Resume[]
}

/**
 * Fetches a single resume by ID, verifying ownership.
 *
 * @param supabase - Server Supabase client
 * @param resumeId - Resume UUID
 * @param userId - Authenticated user ID
 * @returns Resume or null
 */
export async function getResumeById(
  supabase: SupabaseClient<Database>,
  resumeId: string,
  userId: string,
): Promise<Resume | null> {
  const { data, error } = await supabase
    .from('resumes')
    .select('*')
    .eq('id', resumeId)
    .eq('user_id', userId)
    .single()

  if (error && error.code !== 'PGRST116') {
    throw new DatabaseError(error.message, { cause: error })
  }
  return data as Resume | null
}
