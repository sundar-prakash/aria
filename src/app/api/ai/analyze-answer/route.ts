import 'server-only'

import { createSupabaseServerClient, getServerUser } from '@/lib/supabase/server'
import { decrypt } from '@/lib/encryption'
import { callGemini } from '@/lib/ai/resume-parser'
import { ANSWER_ANALYZER_PROMPT, NEXT_QUESTION_GENERATOR_PROMPT } from '@/constants/prompts'
import { GEMINI_MODELS, TOKEN_BUDGETS } from '@/constants/models'
import { errorResponse, AuthError, DatabaseError, ValidationError } from '@/lib/errors'
import { logger } from '@/lib/logger'
import type { InterviewType } from '@/types/interview'

/**
 * POST /api/ai/analyze-answer
 * Evaluates a spoken answer against a question, returning score + feedback, and updates the DB.
 */
export async function POST(request: Request): Promise<Response> {
  try {
    const user = await getServerUser()
    if (!user) throw new AuthError('Unauthorized')

    const body = await request.json()
    const { interviewId, questionId, questionText, answerText, questionNumber, timeTakenSeconds } = body

    if (!interviewId || !questionId || !questionText) {
      throw new ValidationError('Missing required evaluation parameters')
    }

    const supabase = await createSupabaseServerClient()

    // 1. Fetch interview details to get role and difficulty context
    const { data: interview, error: intError } = await supabase
      .from('interviews')
      .select('*')
      .eq('id', interviewId)
      .eq('user_id', user.id)
      .single()

    if (intError || !interview) {
      throw new DatabaseError('Associated interview not found', { cause: intError })
    }

    const isNoAnswer = !answerText || 
      answerText.trim() === '' || 
      answerText === '[No answer spoken]' || 
      answerText === '[No answer]'

    let result = {
      score: isNoAnswer ? 0 : 8,
      breakdown: isNoAnswer 
        ? { accuracy: 0, clarity: 0, relevance: 0, depth: 0, confidence: 0 }
        : { accuracy: 8, clarity: 8, relevance: 8, depth: 7, confidence: 9 },
      what_was_good: isNoAnswer ? 'No answer was provided.' : 'Clear tone and structured thoughts.',
      what_was_missing: isNoAnswer ? 'Entire response was missing.' : 'Could benefit from more quantitative metrics of impact.',
      ideal_answer_hint: 'Provide a structured STAR response outlining technical steps and metrics.',
      one_line_feedback: isNoAnswer ? 'No response detected. Let\'s move to the next question.' : 'Nice response. Let\'s continue.',
    }

    let apiKey = ''

    // 2. Score using Gemini if not in mock mode and there is an answer
    if (process.env.NEXT_PUBLIC_MOCK_SUPABASE !== 'true' && !isNoAnswer) {
      const { data: profile, error: profError } = await supabase
        .from('profiles')
        .select('gemini_api_key')
        .eq('id', user.id)
        .single()

      if (profError || !profile?.gemini_api_key) {
        throw new ValidationError('Gemini API key is required to analyze answer')
      }

      apiKey = await decrypt(profile.gemini_api_key)
      const prompt = ANSWER_ANALYZER_PROMPT(questionText, answerText, {
        target_role: interview.target_role,
        difficulty: interview.difficulty,
        interview_type: interview.interview_type as InterviewType,
      })

      try {
        const responseText = await callGemini(
          apiKey,
          GEMINI_MODELS.PRO,
          prompt,
          TOKEN_BUDGETS.ANSWER_SCORE.output
        )

        const parsed = JSON.parse(responseText)
        result = {
          score: typeof parsed.score === 'number' ? parsed.score : 7,
          breakdown: parsed.breakdown || { accuracy: 7, clarity: 7, relevance: 7, depth: 7, confidence: 7 },
          what_was_good: parsed.what_was_good || 'Answer was recorded.',
          what_was_missing: parsed.what_was_missing || '',
          ideal_answer_hint: parsed.ideal_answer_hint || '',
          one_line_feedback: parsed.one_line_feedback || 'Got it. Moving on.',
        }
      } catch (err) {
        logger.error('Gemini answer analysis failed', { error: String(err), questionId })
        // Dynamic neutral fallback when API fails but we have an answer
        result = {
          score: 5,
          breakdown: { accuracy: 5, clarity: 5, relevance: 5, depth: 5, confidence: 5 },
          what_was_good: 'Response received but AI scoring failed due to service limits.',
          what_was_missing: 'AI evaluation failed.',
          ideal_answer_hint: 'Verify key technical points and structural examples.',
          one_line_feedback: 'Response received. Let\'s move on.',
        }
      }
    }

    // 3. Update the interview_questions table row
    const { error: updateQError } = await supabase
      .from('interview_questions')
      .update({
        answer_text: answerText || '[No answer]',
        score: result.score,
        score_breakdown: result.breakdown,
        ai_feedback: result.one_line_feedback,
        time_taken_seconds: timeTakenSeconds || null,
      })
      .eq('id', questionId)
      .eq('user_id', user.id)

    if (updateQError) {
      logger.error('Failed to update question analysis', { questionId, error: updateQError.message })
      throw new DatabaseError('Failed to save answer score')
    }

    // 4. Increment completed_questions on interviews table
    const nextCompleted = (interview.completed_questions || 0) + 1
    const nextCurrent = (interview.current_question || 0) + 1

    await supabase
      .from('interviews')
      .update({
        completed_questions: nextCompleted,
        current_question: nextCurrent,
      })
      .eq('id', interviewId)
      .eq('user_id', user.id)

    // 5. If there are more questions, dynamically generate the next one
    let nextQuestion = null
    if (nextCurrent < interview.total_questions) {
      if (process.env.NEXT_PUBLIC_MOCK_SUPABASE === 'true') {
        nextQuestion = {
          id: `mock_q_${Date.now()}`,
          interview_id: interviewId,
          user_id: user.id,
          question_number: nextCurrent + 1,
          question_text: `This is a mock follow-up question based on your previous answer regarding ${questionText.substring(0, 20)}...`,
          question_type: 'technical' as const,
        }
      } else {
        let resumeText = ''
        if (interview.resume_id) {
          const { data: resume } = await supabase
            .from('resumes')
            .select('raw_text')
            .eq('id', interview.resume_id)
            .single()
          resumeText = resume?.raw_text || ''
        }

        const prompt = NEXT_QUESTION_GENERATOR_PROMPT(
          {
            target_role: interview.target_role,
            interview_type: interview.interview_type as InterviewType,
            difficulty: interview.difficulty,
            total_questions: interview.total_questions
          },
          questionText,
          answerText || '[No answer provided]',
          resumeText ? resumeText.slice(0, 1000) : undefined,
          undefined // job description
        )

        try {
          const responseText = await callGemini(
            apiKey,
            GEMINI_MODELS.PRO,
            prompt,
            TOKEN_BUDGETS.QUESTION_GEN.output
          )

          const parsedQ = JSON.parse(responseText)
          nextQuestion = {
            interview_id: interviewId,
            user_id: user.id,
            question_number: nextCurrent + 1,
            question_text: parsedQ.text || 'Could you elaborate more on your experience?',
            question_type: parsedQ.type || 'behavioral',
          }
        } catch (err) {
          logger.error('Gemini next question generation failed', { error: String(err) })
          nextQuestion = {
            interview_id: interviewId,
            user_id: user.id,
            question_number: nextCurrent + 1,
            question_text: 'Could you tell me more about your background and how it relates to this role?',
            question_type: 'behavioral' as const,
          }
        }
      }

      // Save the next question
      const { data: insertedQ, error: insertErr } = await supabase
        .from('interview_questions')
        .insert(nextQuestion)
        .select()
        .single()

      if (insertErr || !insertedQ) {
        logger.error('Failed to save next question', { error: insertErr?.message })
      } else {
        nextQuestion = insertedQ
      }
    }

    return Response.json({ ...result, next_question: nextQuestion })
  } catch (error) {
    return errorResponse(error)
  }
}
