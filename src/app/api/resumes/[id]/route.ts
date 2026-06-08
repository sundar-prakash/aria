import 'server-only'

import { createSupabaseServerClient, getServerUser } from '@/lib/supabase/server'
import { errorResponse, AuthError, DatabaseError } from '@/lib/errors'
import { logger } from '@/lib/logger'

/**
 * DELETE /api/resumes/[id]
 * Deletes a candidate resume record and its stored PDF file.
 */
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<Response> {
  try {
    const user = await getServerUser()
    if (!user) throw new AuthError('Unauthorized')

    const { id } = await params
    const supabase = await createSupabaseServerClient()

    // 1. Fetch the resume to check ownership and get storage_path
    const { data: resume, error: fetchError } = await supabase
      .from('resumes')
      .select('*')
      .eq('id', id)
      .eq('user_id', user.id)
      .single()

    if (fetchError || !resume) {
      logger.warn('Resume delete attempt failed: not found or unauthorized', { userId: user.id, resumeId: id })
      return Response.json({ error: 'Resume not found' }, { status: 404 })
    }

    // 2. Delete file from storage
    if (resume.storage_path) {
      const { error: storageError } = await supabase.storage
        .from('resumes')
        .remove([resume.storage_path])

      if (storageError) {
        logger.error('Failed to delete resume from storage', { resumeId: id, error: storageError.message })
      }
    }

    // 3. Delete from DB
    const { error: deleteError } = await supabase
      .from('resumes')
      .delete()
      .eq('id', id)

    if (deleteError) {
      throw new DatabaseError(deleteError.message, { cause: deleteError })
    }

    // 4. If the deleted resume was active, make the next most recent one active
    if (resume.is_active) {
      const { data: remaining } = await supabase
        .from('resumes')
        .select('id')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(1)

      if (remaining && remaining.length > 0) {
        await supabase
          .from('resumes')
          .update({ is_active: true })
          .eq('id', remaining[0].id)
      }
    }

    logger.info('Resume deleted successfully', { userId: user.id, resumeId: id })
    return Response.json({ success: true })
  } catch (error) {
    return errorResponse(error)
  }
}

/**
 * PATCH /api/resumes/[id]
 * Sets a resume as the active resume, deactivating all others.
 */
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<Response> {
  try {
    const user = await getServerUser()
    if (!user) throw new AuthError('Unauthorized')

    const { id } = await params
    const supabase = await createSupabaseServerClient()

    // Verify ownership
    const { data: resume, error: fetchError } = await supabase
      .from('resumes')
      .select('id, user_id')
      .eq('id', id)
      .eq('user_id', user.id)
      .single()

    if (fetchError || !resume) {
      return Response.json({ error: 'Resume not found' }, { status: 404 })
    }

    // Deactivate all user resumes
    await supabase
      .from('resumes')
      .update({ is_active: false })
      .eq('user_id', user.id)

    // Activate the target resume
    const { data: updated, error: updateError } = await supabase
      .from('resumes')
      .update({ is_active: true })
      .eq('id', id)
      .select('*')
      .single()

    if (updateError || !updated) {
      throw new DatabaseError('Failed to update active resume')
    }

    logger.info('Active resume changed', { userId: user.id, resumeId: id })
    return Response.json({ success: true, resume: updated })
  } catch (error) {
    return errorResponse(error)
  }
}
