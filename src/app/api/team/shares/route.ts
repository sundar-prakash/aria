import 'server-only'

import { createSupabaseServerClient, getServerUser } from '@/lib/supabase/server'
import { errorResponse, AuthError, DatabaseError, ValidationError } from '@/lib/errors'
import { logger } from '@/lib/logger'

/**
 * GET /api/team/shares
 * Returns all candidate shares tracked by the authenticated recruiter.
 */
export async function GET(): Promise<Response> {
  try {
    const user = await getServerUser()
    if (!user) throw new AuthError('Unauthorized')

    const supabase = await createSupabaseServerClient()

    const { data: shares, error } = await supabase
      .from('candidate_shares')
      .select(`
        id,
        candidate_name,
        created_at,
        interview_id,
        interviews (
          target_role,
          interview_type,
          difficulty
        )
      `)
      .eq('recruiter_id', user.id)
      .order('created_at', { ascending: false })

    if (error) throw new DatabaseError('Failed to fetch tracked shares', { cause: error })

    return Response.json({ shares })
  } catch (error) {
    return errorResponse(error)
  }
}

/**
 * POST /api/team/shares
 * Tracks a candidate's public shared interview.
 */
export async function POST(request: Request): Promise<Response> {
  try {
    const user = await getServerUser()
    if (!user) throw new AuthError('Unauthorized')

    const body = await request.json()
    const { interviewId, candidateName } = body

    if (!interviewId || !candidateName) {
      throw new ValidationError('Missing interviewId or candidateName')
    }

    const supabase = await createSupabaseServerClient()

    // 1. Verify the interview exists and is shared
    const { data: interview, error: intError } = await supabase
      .from('interviews')
      .select('id, is_shared, target_role, interview_type, difficulty')
      .eq('id', interviewId)
      .single()

    if (intError || !interview) {
      throw new ValidationError('Interview not found or does not exist.')
    }

    if (!interview.is_shared) {
      throw new ValidationError('This candidate report has not been set to public sharing.')
    }

    // 2. Fetch feedback score
    const { data: feedback } = await supabase
      .from('interview_feedback')
      .select('overall_score, hire_recommendation')
      .eq('interview_id', interviewId)
      .single()

    // 3. Create the share tracking record
    const { data: share, error: shareError } = await supabase
      .from('candidate_shares')
      .insert({
        recruiter_id: user.id,
        interview_id: interviewId,
        candidate_name: candidateName,
      })
      .select('id, candidate_name, created_at, interview_id')
      .single()

    if (shareError || !share) {
      logger.error('Failed to create candidate share entry', { recruiterId: user.id, interviewId, error: shareError?.message })
      throw new DatabaseError('Failed to track candidate share in database', { cause: shareError })
    }

    logger.info('Recruiter tracked new candidate', { recruiterId: user.id, interviewId })
    return Response.json({
      success: true,
      share: {
        ...share,
        interviews: interview,
        overall_score: feedback?.overall_score || null,
        hire_recommendation: feedback?.hire_recommendation || null,
      },
    })
  } catch (error) {
    return errorResponse(error)
  }
}
