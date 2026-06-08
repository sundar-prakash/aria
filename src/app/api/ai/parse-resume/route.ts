import 'server-only'

import { createSupabaseServerClient, getServerUser } from '@/lib/supabase/server'
import { decrypt } from '@/lib/encryption'
import { extractPDFText } from '@/lib/ai/pdf-utils'
import { parseResumeWithGemini, callGemini } from '@/lib/ai/resume-parser'
import { calculateATSScore } from '@/lib/ai/ats-calculator'
import { ATS_SCORER_PROMPT } from '@/constants/prompts'
import { GEMINI_MODELS, TOKEN_BUDGETS } from '@/constants/models'
import { errorResponse, AuthError, DatabaseError, GeminiError } from '@/lib/errors'
import { logger } from '@/lib/logger'
import { z } from 'zod'
import type { ParsedResume, ATSBreakdown, ATSSuggestion } from '@/types/resume'
import type { UserProfile } from '@/types/user'
import type { Json } from '@/types/supabase'

const BodySchema = z.object({
  resumeId: z.string().uuid(),
  storagePath: z.string().min(1),
})

/**
 * POST /api/ai/parse-resume
 * Downloads resume PDF from storage, extracts text, calls Gemini to parse to JSON,
 * runs ATS scoring (with fallback), and updates the DB. Auth required.
 */
export async function POST(request: Request): Promise<Response> {
  try {
    const user = await getServerUser()
    if (!user) throw new AuthError('Unauthorized')

    const body = await request.json()
    const parsed = BodySchema.safeParse(body)
    if (!parsed.success) {
      return Response.json({ error: 'Invalid request' }, { status: 400 })
    }

        const { resumeId, storagePath } = parsed.data
    const supabase = await createSupabaseServerClient()

    if (process.env.NEXT_PUBLIC_MOCK_SUPABASE === 'true') {
      await supabase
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

      return Response.json({ success: true, resumeId })
    }

    // 1. Fetch user profile for key and target role
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()

    if (profileError || !profile) {
      await supabase.from('resumes').update({ parse_status: 'failed' }).eq('id', resumeId)
      throw new DatabaseError('User profile not found')
    }

    const userProfile = profile as unknown as UserProfile

    if (!userProfile.gemini_api_key) {
      await supabase.from('resumes').update({ parse_status: 'failed' }).eq('id', resumeId)
      return Response.json({ error: 'Gemini API key not configured' }, { status: 400 })
    }

    let apiKey: string
    try {
      apiKey = await decrypt(userProfile.gemini_api_key)
    } catch (err) {
      logger.error('Failed to decrypt Gemini API key', { userId: user.id })
      await supabase.from('resumes').update({ parse_status: 'failed' }).eq('id', resumeId)
      throw new GeminiError('API key decryption failed')
    }

    // 2. Download PDF from storage
    const { data: fileData, error: downloadError } = await supabase.storage
      .from('resumes')
      .download(storagePath)

    if (downloadError || !fileData) {
      logger.error('Resume download from storage failed', { resumeId, error: downloadError?.message })
      await supabase.from('resumes').update({ parse_status: 'failed' }).eq('id', resumeId)
      throw new Error('Could not download resume file')
    }

    // 3. Extract text
    const buffer = Buffer.from(await fileData.arrayBuffer())
    const rawText = await extractPDFText(buffer)

    // === Step 1: Parse resume structure with Gemini ===
    let parsedContent: ParsedResume
    try {
      parsedContent = await parseResumeWithGemini(apiKey, rawText)
    } catch (err) {
      logger.error('Gemini resume parsing failed', { resumeId, error: String(err) })
      await supabase.from('resumes').update({ parse_status: 'failed' }).eq('id', resumeId)
      throw new GeminiError('Failed to parse resume content')
    }

    // Update with parsed content first
    await supabase
      .from('resumes')
      .update({
        raw_text: rawText,
        parsed_content: parsedContent as unknown as Json,
      })
      .eq('id', resumeId)

    // === Step 2: ATS scoring & Suggestions ===
    let overallScore = 0
    let breakdown: ATSBreakdown = { contact: 0, summary: 0, keywords: 0, experience: 0, education: 0, skills: 0, formatting: 0 }
    let suggestions: ATSSuggestion[] = []
    let usedFallback = false

    try {
      const atsPrompt = ATS_SCORER_PROMPT(parsedContent, userProfile)
      const atsResponse = await callGemini(
        apiKey,
        GEMINI_MODELS.FLASH,
        atsPrompt,
        TOKEN_BUDGETS.ATS_CHECK.output,
      )

      const atsResult = JSON.parse(atsResponse)
      overallScore = atsResult.overall_score ?? 0
      breakdown = atsResult.breakdown ?? {}
      suggestions = atsResult.suggestions ?? []
    } catch (err) {
      logger.warn('Gemini ATS scoring failed, falling back to local calculator', { resumeId, error: String(err) })
      usedFallback = true
    }

    if (usedFallback) {
      const localResult = calculateATSScore(parsedContent, userProfile)
      overallScore = localResult.overall_score
      breakdown = localResult.breakdown
      suggestions = localResult.suggestions
    }

    // Save final scoring results to DB
    const { error: updateError } = await supabase
      .from('resumes')
      .update({
        ats_score: overallScore,
        ats_breakdown: breakdown as unknown as Json,
        ats_suggestions: suggestions as unknown as Json,
        parse_status: 'done',
      })
      .eq('id', resumeId)

    if (updateError) {
      logger.error('Failed to update resume ATS score during parse', { resumeId, error: updateError.message })
      throw new DatabaseError('Failed to save parsing and scoring results')
    }

    logger.info('Resume parse and score task complete', { resumeId, usedFallback })
    return Response.json({ success: true, resumeId })
  } catch (error) {
    return errorResponse(error)
  }
}
