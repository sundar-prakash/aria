import { createSupabaseServerClient, getServerUser } from '@/lib/supabase/server'
import { errorResponse, AuthError } from '@/lib/errors'
import { logger } from '@/lib/logger'
import type { NextRequest } from 'next/server'

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
): Promise<Response> {
  try {
    const user = await getServerUser()
    if (!user) throw new AuthError('Unauthorized')

    const { id: resumeId } = await params
    const supabase = await createSupabaseServerClient()

    const { data: resume, error } = await supabase
      .from('resumes')
      .select('*')
      .eq('id', resumeId)
      .eq('user_id', user.id)
      .single()

    if (error || !resume) {
      logger.error('Resume status lookup failed', { resumeId, userId: user.id, error })
      return Response.json(
        { error: 'Resume not found', details: error ? error.message : 'No resume returned' },
        { status: 404 }
      )
    }

    return Response.json({ parseStatus: resume.parse_status, resume })
  } catch (error) {
    return errorResponse(error)
  }
}
