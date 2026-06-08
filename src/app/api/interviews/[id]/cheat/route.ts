import 'server-only'

import { createSupabaseServerClient, getServerUser } from '@/lib/supabase/server'
import { errorResponse, AuthError, DatabaseError, ValidationError } from '@/lib/errors'
import { logger } from '@/lib/logger'

interface RouteContext {
  params: Promise<{ id: string }>
}

/**
 * POST /api/interviews/[id]/cheat
 * Logs a tab switch, fullscreen escape, or other anti-cheat warning/critical event.
 */
export async function POST(request: Request, context: RouteContext): Promise<Response> {
  try {
    const user = await getServerUser()
    if (!user) throw new AuthError('Unauthorized')

    const { id } = await context.params
    if (!id) throw new ValidationError('Missing interview ID')

    const body = await request.json()
    const { eventType, severity, questionNumber } = body

    if (!eventType) {
      throw new ValidationError('Missing eventType')
    }

    const supabase = await createSupabaseServerClient()

    const { error } = await supabase
      .from('anti_cheat_events')
      .insert({
        interview_id: id,
        user_id: user.id,
        event_type: eventType,
        severity: severity || 'warning',
        question_number: questionNumber || null,
      })

    if (error) {
      logger.error('Failed to log anti-cheat event', { interviewId: id, error: error.message })
      throw new DatabaseError('Failed to record event in database', { cause: error })
    }

    logger.warn('Anti-cheat event recorded', { interviewId: id, userId: user.id, eventType, severity })
    return Response.json({ success: true })
  } catch (error) {
    return errorResponse(error)
  }
}
