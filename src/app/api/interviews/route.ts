import 'server-only'

import { createSupabaseServerClient, getServerUser } from '@/lib/supabase/server'
import { decrypt } from '@/lib/encryption'
import { callGemini } from '@/lib/ai/resume-parser'
import { QUESTION_GENERATOR_PROMPT } from '@/constants/prompts'
import { GEMINI_MODELS, TOKEN_BUDGETS } from '@/constants/models'
import { InterviewConfigSchema } from '@/lib/utils/validation'
import { errorResponse, AuthError, ValidationError, DatabaseError } from '@/lib/errors'
import { logger } from '@/lib/logger'
import type { UserProfile } from '@/types/user'

/**
 * GET /api/interviews
 * Fetches all interviews for the authenticated user, sorted by created_at descending.
 */
export async function GET(): Promise<Response> {
  try {
    const user = await getServerUser()
    if (!user) throw new AuthError('Unauthorized')

    const supabase = await createSupabaseServerClient()
    const { data: interviews, error } = await supabase
      .from('interviews')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (error) throw new DatabaseError(error.message, { cause: error })

    return Response.json({ interviews: interviews || [] })
  } catch (error) {
    return errorResponse(error)
  }
}

/**
 * POST /api/interviews
 * Creates a new interview session and pre-generates all N questions using Gemini PRO.
 */
export async function POST(request: Request): Promise<Response> {
  try {
    const user = await getServerUser()
    if (!user) throw new AuthError('Unauthorized')

    const body = await request.json()
    const parsed = InterviewConfigSchema.safeParse(body)
    if (!parsed.success) {
      throw new ValidationError('Invalid interview configuration options')
    }

    const { target_role, interview_type, difficulty, total_questions, resume_id, job_description } = parsed.data

    const supabase = await createSupabaseServerClient()

    // 1. Fetch user profile
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()

    if (profileError || !profile) {
      throw new DatabaseError('User profile not found', { cause: profileError })
    }

    // 2. Insert interview row in DB (initially pending)
    const { data: interview, error: dbError } = await supabase
      .from('interviews')
      .insert({
        user_id: user.id,
        resume_id: resume_id || null,
        target_role,
        interview_type,
        difficulty,
        total_questions,
        status: 'pending',
        completed_questions: 0,
        current_question: 0,
      })
      .select('id')
      .single()

    if (dbError || !interview) {
      logger.error('Interview DB insert failed', { userId: user.id, error: dbError?.message })
      throw new DatabaseError('Failed to create interview record')
    }

    const interviewId = interview.id

    // 3. Generate Questions (Mock, Live, or Custom)
    let questionsList: Array<{ text: string; type: string }> = []
    const { customQuestions } = parsed.data

    if (customQuestions && customQuestions.length > 0) {
      questionsList = customQuestions.map((q) => ({
        text: q,
        type: interview_type,
      }))
    } else if (process.env.NEXT_PUBLIC_MOCK_SUPABASE === 'true') {
      // Return predefined mock questions for testing and Playwright E2E
      questionsList = [
        {
          text: `Can you tell me about yourself and your experience with ${target_role}?`,
          type: 'behavioral',
        },
        {
          text: `How do you optimize application rendering and layout performance in ${target_role}?`,
          type: 'technical',
        },
        {
          text: 'Explain how you approach structuring complex state and data flow in your applications.',
          type: 'technical',
        },
        {
          text: 'Describe a challenging engineering conflict you encountered and how you resolved it.',
          type: 'behavioral',
        },
        {
          text: 'How would you design a scalable, low-latency API for real-time notifications?',
          type: 'system_design',
        },
      ].slice(0, total_questions)
    } else {
      // Live Gemini call
      if (!profile.gemini_api_key) {
        throw new ValidationError('Please onboard your Gemini API key in Settings first.')
      }

      const apiKey = await decrypt(profile.gemini_api_key)

      // Fetch resume text if resume_id is provided
      let resumeText = ''
      if (resume_id) {
        const { data: resume } = await supabase
          .from('resumes')
          .select('raw_text')
          .eq('id', resume_id)
          .eq('user_id', user.id)
          .single()
        resumeText = resume?.raw_text || ''
      }

      const prompt = QUESTION_GENERATOR_PROMPT(
        { target_role, interview_type, difficulty, total_questions: 1 },
        profile as unknown as UserProfile,
        resumeText ? resumeText.slice(0, 1000) : undefined,
        job_description || undefined
      )

      try {
        const responseText = await callGemini(
          apiKey,
          GEMINI_MODELS.PRO,
          prompt,
          TOKEN_BUDGETS.QUESTION_GEN.output
        )

        const parsedQuestions = JSON.parse(responseText)
        if (Array.isArray(parsedQuestions)) {
          questionsList = parsedQuestions.map((q: { text?: string; type?: string }) => ({
            text: q.text || 'Tell me about a time you solved a complex problem.',
            type: q.type || 'behavioral',
          }))
        } else {
          throw new Error('Invalid JSON format returned from Gemini')
        }
      } catch (err) {
        logger.error('Gemini question generation failed', { error: String(err), interviewId })
        // Fallback questions so the interview doesn't crash completely
        questionsList = [
          { text: `Walk me through your experience as a ${target_role}.`, type: 'behavioral' }
        ]
      }
    }

    // 4. Save questions to DB
    const insertPromises = questionsList.map((q, idx) => {
      return supabase.from('interview_questions').insert({
        interview_id: interviewId,
        user_id: user.id,
        question_number: idx + 1,
        question_text: q.text,
        question_type: q.type,
      })
    })

    await Promise.all(insertPromises)

    logger.info('Interview session initialized with questions', { userId: user.id, interviewId })
    return Response.json({ interviewId })
  } catch (error) {
    return errorResponse(error)
  }
}
