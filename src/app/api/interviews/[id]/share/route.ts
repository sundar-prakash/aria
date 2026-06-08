import 'server-only'

import { createSupabaseServerClient, getServerUser } from '@/lib/supabase/server'
import { errorResponse, AuthError, DatabaseError, ValidationError } from '@/lib/errors'
import { logger } from '@/lib/logger'

interface RouteContext {
  params: Promise<{ id: string }>
}

/**
 * GET /api/interviews/[id]/share
 * Returns the share status and token for a specific interview.
 */
export async function GET(request: Request, context: RouteContext): Promise<Response> {
  try {
    const user = await getServerUser()
    if (!user) throw new AuthError('Unauthorized')

    const { id } = await context.params
    if (!id) throw new ValidationError('Missing interview ID')

    const supabase = await createSupabaseServerClient()
    const { data: interview, error } = await supabase
      .from('interviews')
      .select('is_shared, share_token')
      .eq('id', id)
      .eq('user_id', user.id)
      .single()

    if (error || !interview) {
      throw new DatabaseError('Interview not found or database query failed', { cause: error })
    }

    return Response.json({
      isShared: interview.is_shared,
      shareToken: interview.share_token,
    })
  } catch (error) {
    return errorResponse(error)
  }
}

/**
 * POST /api/interviews/[id]/share
 * Toggles the public sharing status of an interview.
 */
export async function POST(request: Request, context: RouteContext): Promise<Response> {
  try {
    const user = await getServerUser()
    if (!user) throw new AuthError('Unauthorized')

    const { id } = await context.params
    if (!id) throw new ValidationError('Missing interview ID')

    const body = await request.json()
    const { isShared } = body

    if (typeof isShared !== 'boolean') {
      throw new ValidationError('Invalid share state value')
    }

    const supabase = await createSupabaseServerClient()

    const { data: interview, error } = await supabase
      .from('interviews')
      .update({ is_shared: isShared })
      .eq('id', id)
      .eq('user_id', user.id)
      .select('is_shared, share_token')
      .single()

    if (error || !interview) {
      logger.error('Failed to toggle interview sharing', { interviewId: id, error: error?.message })
      throw new DatabaseError('Failed to update share setting in database', { cause: error })
    }

    logger.info('Interview share status updated', { interviewId: id, isShared })
    return Response.json({
      success: true,
      isShared: interview.is_shared,
      shareToken: interview.share_token,
    })
  } catch (error) {
    return errorResponse(error)
  }
}
