import 'server-only'

import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@/types/supabase'
import { DatabaseError } from '@/lib/errors'
import type {
  Interview,
  InterviewQuestion,
  InterviewFeedback,
  AntiCheatEvent,
} from '@/types/interview'

/**
 * Fetches a single interview by ID, validating ownership.
 *
 * @param supabase - Server Supabase client
 * @param interviewId - Interview UUID
 * @param userId - Authenticated user ID
 * @returns Interview or null
 */
export async function getInterviewById(
  supabase: SupabaseClient<Database>,
  interviewId: string,
  userId: string,
): Promise<Interview | null> {
  const { data, error } = await supabase
    .from('interviews')
    .select('*')
    .eq('id', interviewId)
    .eq('user_id', userId)
    .single()

  if (error && error.code !== 'PGRST116') {
    throw new DatabaseError(error.message, { cause: error })
  }

  return data as Interview | null
}

/**
 * Fetches the feedback details for an interview.
 *
 * @param supabase - Server Supabase client
 * @param interviewId - Interview UUID
 * @param userId - Authenticated user ID
 * @returns InterviewFeedback or null
 */
export async function getInterviewFeedback(
  supabase: SupabaseClient<Database>,
  interviewId: string,
  userId: string,
): Promise<InterviewFeedback | null> {
  const { data, error } = await supabase
    .from('interview_feedback')
    .select('*')
    .eq('interview_id', interviewId)
    .eq('user_id', userId)
    .single()

  if (error && error.code !== 'PGRST116') {
    throw new DatabaseError(error.message, { cause: error })
  }

  return data as InterviewFeedback | null
}

/**
 * Fetches all questions for a given interview.
 *
 * @param supabase - Server Supabase client
 * @param interviewId - Interview UUID
 * @param userId - Authenticated user ID
 * @returns Array of InterviewQuestion objects
 */
export async function getInterviewQuestions(
  supabase: SupabaseClient<Database>,
  interviewId: string,
  userId: string,
): Promise<InterviewQuestion[]> {
  const { data, error } = await supabase
    .from('interview_questions')
    .select('*')
    .eq('interview_id', interviewId)
    .eq('user_id', userId)
    .order('question_number', { ascending: true })

  if (error) {
    throw new DatabaseError(error.message, { cause: error })
  }

  return (data ?? []) as InterviewQuestion[]
}

/**
 * Fetches all proctoring anti-cheat events for a given interview.
 *
 * @param supabase - Server Supabase client
 * @param interviewId - Interview UUID
 * @param userId - Authenticated user ID
 * @returns Array of AntiCheatEvent objects
 */
export async function getAntiCheatEvents(
  supabase: SupabaseClient<Database>,
  interviewId: string,
  userId: string,
): Promise<AntiCheatEvent[]> {
  const { data, error } = await supabase
    .from('anti_cheat_events')
    .select('*')
    .eq('interview_id', interviewId)
    .eq('user_id', userId)
    .order('created_at', { ascending: true })

  if (error) {
    throw new DatabaseError(error.message, { cause: error })
  }

  return (data ?? []) as AntiCheatEvent[]
}

/**
 * Fetches all interviews for a user, ordered by creation date descending.
 *
 * @param supabase - Server Supabase client
 * @param userId - Authenticated user ID
 * @returns Array of Interview objects
 */
export async function getUserInterviews(
  supabase: SupabaseClient<Database>,
  userId: string,
): Promise<Interview[]> {
  const { data, error } = await supabase
    .from('interviews')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) {
    throw new DatabaseError(error.message, { cause: error })
  }

  return (data ?? []) as Interview[]
}
