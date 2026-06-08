import 'server-only'

import { createSupabaseServerClient, getServerUser } from '@/lib/supabase/server'
import { errorResponse, AuthError, ValidationError, UploadError } from '@/lib/errors'
import { logger } from '@/lib/logger'

/**
 * POST /api/recordings/upload
 * Accepts a multipart form with:
 * - `interviewId`: string
 * - `chunkIndex`: string representing the index of the chunk
 * - `file`: WebM recording blob/file
 *
 * Uploads chunk to Supabase Storage path:
 * recordings/{userId}/{interviewId}/chunk-{index}.webm
 */
export async function POST(request: Request): Promise<Response> {
  try {
    const user = await getServerUser()
    if (!user) {
      throw new AuthError('Unauthorized')
    }

    const formData = await request.formData()
    const interviewId = formData.get('interviewId') as string
    const chunkIndexStr = formData.get('chunkIndex') as string
    const file = formData.get('file')

    if (!interviewId || !chunkIndexStr || !file || !(file instanceof File)) {
      throw new ValidationError('Missing required fields (interviewId, chunkIndex, or file)')
    }

    const chunkIndex = parseInt(chunkIndexStr, 10)
    if (isNaN(chunkIndex)) {
      throw new ValidationError('Invalid chunkIndex')
    }

    const supabase = await createSupabaseServerClient()

    // Verify interview exists and belongs to the user
    const { data: interview, error: intError } = await supabase
      .from('interviews')
      .select('id')
      .eq('id', interviewId)
      .eq('user_id', user.id)
      .single()

    if (intError || !interview) {
      throw new ValidationError('Interview not found or unauthorized')
    }

    const buffer = Buffer.from(await file.arrayBuffer())

    // Pad index for ordering: e.g. chunk-000.webm, chunk-001.webm
    const paddedIndex = String(chunkIndex).padStart(3, '0')
    const storagePath = `${user.id}/${interviewId}/chunk-${paddedIndex}.webm`

    const { error: uploadError } = await supabase.storage
      .from('recordings')
      .upload(storagePath, buffer, {
        contentType: 'video/webm',
        upsert: true,
      })

    if (uploadError) {
      logger.error('Recording chunk storage upload failed', {
        userId: user.id,
        interviewId,
        chunkIndex,
        error: uploadError.message,
      })
      throw new UploadError('Storage upload failed')
    }

    logger.info('Recording chunk uploaded', { userId: user.id, interviewId, chunkIndex })

    return Response.json({ success: true })
  } catch (error) {
    return errorResponse(error)
  }
}
