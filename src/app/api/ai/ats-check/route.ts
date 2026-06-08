import 'server-only'

import { createSupabaseServerClient, getServerUser } from '@/lib/supabase/server'
import { decrypt } from '@/lib/encryption'
import { calculateATSScore } from '@/lib/ai/ats-calculator'
import { callGemini } from '@/lib/ai/resume-parser'
import { ATS_SCORER_PROMPT } from '@/constants/prompts'
import { GEMINI_MODELS, TOKEN_BUDGETS } from '@/constants/models'
import { errorResponse, AuthError, DatabaseError } from '@/lib/errors'
import { logger } from '@/lib/logger'
import { z } from 'zod'
import type { ParsedResume, ATSBreakdown, ATSSuggestion } from '@/types/resume'
import type { UserProfile } from '@/types/user'
import type { Json } from '@/types/supabase'

const BodySchema = z.object({
  resumeId: z.string().uuid(),
})

/**
 * POST /api/ai/ats-check
 * Body: { resumeId }
 * Returns ATS compatibility score, breakdown, and suggestions.
 * Uses Gemini if API key is present; otherwise falls back to local rules-based calculator.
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

    const { resumeId } = parsed.data
    const supabase = await createSupabaseServerClient()

    // 1. Fetch the resume
    const { data: resume, error: resumeError } = await supabase
      .from('resumes')
      .select('*')
      .eq('id', resumeId)
      .eq('user_id', user.id)
      .single()

    if (resumeError || !resume) {
      return Response.json({ error: 'Resume not found' }, { status: 404 })
    }

    // If already scored, we can return the cached result
    if (resume.ats_score !== null && resume.ats_breakdown !== null && resume.parse_status === 'done') {
      return Response.json({
        score: resume.ats_score,
        breakdown: resume.ats_breakdown,
        suggestions: resume.ats_suggestions,
      })
    }

    if (!resume.parsed_content) {
      return Response.json({ error: 'Resume must be parsed first' }, { status: 400 })
    }

    // 2. Fetch the user profile
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()

    if (profileError || !profile) {
      throw new DatabaseError('User profile not found')
    }

    const userProfile = profile as unknown as UserProfile
    const parsedContent = resume.parsed_content as unknown as ParsedResume

    let overallScore = 0
    let breakdown: ATSBreakdown = { contact: 0, summary: 0, keywords: 0, experience: 0, education: 0, skills: 0, formatting: 0 }
    let suggestions: ATSSuggestion[] = []

    let usedFallback = false

    // 3. Score the resume
    if (userProfile.gemini_api_key) {
      try {
        const apiKey = await decrypt(userProfile.gemini_api_key)
        const prompt = ATS_SCORER_PROMPT(parsedContent, userProfile)
        
        const responseText = await callGemini(
          apiKey,
          GEMINI_MODELS.FLASH,
          prompt,
          TOKEN_BUDGETS.ATS_CHECK.output,
        )

        const atsResult = JSON.parse(responseText)
        overallScore = atsResult.overall_score ?? 0
        breakdown = atsResult.breakdown ?? {}
        suggestions = atsResult.suggestions ?? []
      } catch (err) {
        logger.warn('Gemini ATS scoring failed, falling back to local calculator', { resumeId, error: String(err) })
        usedFallback = true
      }
    } else {
      usedFallback = true
    }

    if (usedFallback) {
      const localResult = calculateATSScore(parsedContent, userProfile)
      overallScore = localResult.overall_score
      breakdown = localResult.breakdown
      suggestions = localResult.suggestions
    }

    // 4. Save results to database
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
      logger.error('Failed to update resume ATS score', { resumeId, error: updateError.message })
      throw new DatabaseError('Failed to save ATS scoring results')
    }

    logger.info('Resume ATS check complete', { resumeId, usedFallback })

    return Response.json({
      score: overallScore,
      breakdown,
      suggestions,
    })
  } catch (error) {
    return errorResponse(error)
  }
}
