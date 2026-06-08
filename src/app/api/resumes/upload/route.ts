import 'server-only'

import { createSupabaseServerClient, getServerUser } from '@/lib/supabase/server'
import { validatePDFBuffer, extractPDFText } from '@/lib/ai/pdf-utils'
import { errorResponse, AuthError, UploadError } from '@/lib/errors'
import { logger } from '@/lib/logger'
import type { Json } from '@/types/supabase'

/**
 * POST /api/resumes/upload
 * Accepts a multipart form with a `file` field (PDF, max 5MB).
 * Validates, uploads to Supabase Storage, creates DB record.
 * Returns the resume ID to poll for parse status.
 */
export async function POST(request: Request): Promise<Response> {
  try {
    const user = await getServerUser()
    if (!user) throw new AuthError('Unauthorized')

    const formData = await request.formData()
    const file = formData.get('file')

    if (!file || !(file instanceof File)) {
      throw new UploadError('No file provided')
    }

    if (file.type !== 'application/pdf') {
      throw new UploadError('Only PDF files are accepted')
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    validatePDFBuffer(buffer, file.name)

    const supabase = await createSupabaseServerClient()
    const resumeId = crypto.randomUUID()
    const storagePath = `${user.id}/${resumeId}.pdf`

    // Upload to private Supabase Storage bucket
    const { error: uploadError } = await supabase.storage
      .from('resumes')
      .upload(storagePath, buffer, {
        contentType: 'application/pdf',
        upsert: false,
      })

    if (uploadError) {
      logger.error('Resume storage upload failed', { userId: user.id, error: uploadError.message })
      throw new Error('Storage upload failed')
    }

    // Deactivate previous resumes
    await supabase
      .from('resumes')
      .update({ is_active: false })
      .eq('user_id', user.id)

    // Create DB record
    const { data: resume, error: dbError } = await supabase
      .from('resumes')
      .insert({
        id: resumeId,
        user_id: user.id,
        file_name: file.name,
        file_size: file.size,
        storage_path: storagePath,
        is_active: true,
        parse_status: 'processing',
      })
      .select('id')
      .single()

    if (dbError || !resume) {
      logger.error('Resume DB insert failed', { userId: user.id, error: dbError?.message })
      throw new Error('Database error')
    }

    logger.info('Resume uploaded', { userId: user.id, resumeId })

    // Kick off async parse (fire-and-forget — handled by /api/ai/parse-resume or mock update)
    if (process.env.NEXT_PUBLIC_MOCK_SUPABASE === 'true') {
      setTimeout(async () => {
        try {
          const mockSupabase = await createSupabaseServerClient()
          await mockSupabase
            .from('resumes')
            .update({
              raw_text: 'Mock raw text from E2E',
              parsed_content: {
                personal_info: { name: 'E2E Test User', email: 'e2e@example.com' },
                summary: 'E2E mock parsed resume summary',
                education: [],
                experience: [],
                skills: { technical: ['Playwright', 'React'], soft: [], tools: [], languages: [] },
                projects: [],
                certifications: [],
              } as unknown as Json,
              ats_score: 85,
              ats_breakdown: {
                contact: 10,
                summary: 10,
                experience: 20,
                skills: 30,
                formatting: 15,
              } as unknown as Json,
              ats_suggestions: [
                { id: '1', section: 'summary', type: 'improve', priority: 'medium', message: 'Add target role explicitly to summary.' }
              ] as unknown as Json,
              parse_status: 'done',
            })
            .eq('id', resumeId)
        } catch (err) {
          logger.error('Failed to trigger mock resume parse', { resumeId, error: String(err) })
        }
      }, 500)
    } else {
      const requestUrl = new URL(request.url)
      const cookieHeader = request.headers.get('cookie') ?? ''
      fetch(`${requestUrl.origin}/api/ai/parse-resume`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookieHeader },
        body: JSON.stringify({ resumeId, storagePath }),
      }).catch((err) => {
        logger.error('Failed to trigger resume parse', { resumeId, error: String(err) })
      })
    }

    return Response.json({ resumeId, parseStatus: 'processing' })
  } catch (error) {
    return errorResponse(error)
  }
}
