import 'server-only'

import { createSupabaseServerClient, getServerUser } from '@/lib/supabase/server'
import { errorResponse, AuthError, DatabaseError, ValidationError } from '@/lib/errors'
import { logger } from '@/lib/logger'
import type { Database } from '@/types/supabase'

interface RouteContext {
  params: Promise<{ id: string }>
}

/**
 * GET /api/interviews/[id]
 * Fetches an interview session and its list of generated questions.
 */
export async function GET(request: Request, context: RouteContext): Promise<Response> {
  try {
    const user = await getServerUser()
    if (!user) throw new AuthError('Unauthorized')

    const { id } = await context.params
    if (!id) throw new ValidationError('Missing interview ID')

    const supabase = await createSupabaseServerClient()

    // 1. Fetch interview
    const { data: interview, error: intError } = await supabase
      .from('interviews')
      .select('*')
      .eq('id', id)
      .eq('user_id', user.id)
      .single()

    if (intError || !interview) {
      throw new DatabaseError('Interview not found', { cause: intError })
    }

    // 2. Fetch questions
    const { data: questions, error: qError } = await supabase
      .from('interview_questions')
      .select('*')
      .eq('interview_id', id)
      .eq('user_id', user.id)
      .order('question_number', { ascending: true })

    if (qError) {
      throw new DatabaseError('Failed to fetch questions', { cause: qError })
    }

    return Response.json({
      interview,
      questions: questions || [],
    })
  } catch (error) {
    return errorResponse(error)
  }
}

/**
 * PATCH /api/interviews/[id]
 * Updates fields on an interview session (e.g. status, timing, current question index).
 */
export async function PATCH(request: Request, context: RouteContext): Promise<Response> {
  try {
    const user = await getServerUser()
    if (!user) throw new AuthError('Unauthorized')

    const { id } = await context.params
    if (!id) throw new ValidationError('Missing interview ID')

    const body = await request.json()

    const supabase = await createSupabaseServerClient()

    // White-list fields that are safe to update
    const { status, current_question, completed_questions, started_at, completed_at, duration_seconds } = body

    const updateFields: Database['public']['Tables']['interviews']['Update'] = {}
    if (status !== undefined) updateFields.status = status
    if (current_question !== undefined) updateFields.current_question = current_question
    if (completed_questions !== undefined) updateFields.completed_questions = completed_questions
    if (started_at !== undefined) updateFields.started_at = started_at
    if (completed_at !== undefined) updateFields.completed_at = completed_at
    if (duration_seconds !== undefined) updateFields.duration_seconds = duration_seconds

    if (Object.keys(updateFields).length === 0) {
      throw new ValidationError('No valid update fields provided')
    }

    const { data: updated, error } = await supabase
      .from('interviews')
      .update(updateFields)
      .eq('id', id)
      .eq('user_id', user.id)
      .select('*')
      .single()

    if (error || !updated) {
      logger.error('Interview PATCH update failed', { interviewId: id, error: error?.message })
      throw new DatabaseError('Failed to update interview details', { cause: error })
    }

    logger.info('Interview updated', { interviewId: id, fields: Object.keys(updateFields) })
    return Response.json({ interview: updated })
  } catch (error) {
    return errorResponse(error)
  }
}
