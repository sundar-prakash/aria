import { describe, it, expect, vi, beforeEach } from 'vitest'
import { POST } from './route'

// Mock server auth/client helpers
vi.mock('@/lib/supabase/server', () => ({
  getServerUser: vi.fn(),
  createSupabaseServerClient: vi.fn(),
}))

// Mock encryption
vi.mock('@/lib/encryption', () => ({
  decrypt: vi.fn(),
}))

// Mock resume-parser/Gemini calls
vi.mock('@/lib/ai/resume-parser', () => ({
  callGemini: vi.fn(),
}))

import { getServerUser, createSupabaseServerClient } from '@/lib/supabase/server'
import { decrypt } from '@/lib/encryption'
import { callGemini } from '@/lib/ai/resume-parser'

describe('POST /api/ai/analyze-answer Route Handler', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    process.env.NEXT_PUBLIC_MOCK_SUPABASE = 'false'
  })

  it('should evaluate answer with Gemini and update database record', async () => {
    vi.mocked(getServerUser).mockResolvedValueOnce({ id: 'test-user-id' } as any)
    vi.mocked(decrypt).mockResolvedValueOnce('mock-decrypted-key')

    const analysisResult = {
      score: 9,
      breakdown: { accuracy: 9, clarity: 9, relevance: 9, depth: 8, confidence: 10 },
      what_was_good: 'Clear answer',
      what_was_missing: 'More metrics',
      ideal_answer_hint: 'STAR method',
      one_line_feedback: 'Solid',
    }
    vi.mocked(callGemini).mockResolvedValueOnce(JSON.stringify(analysisResult))

    // Supabase query mocks
    const interviewSingleMock = vi.fn().mockResolvedValue({
      data: { id: 'int-id', target_role: 'Engineer', difficulty: 'senior', interview_type: 'technical', completed_questions: 0, current_question: 0 },
      error: null,
    })

    const profileSingleMock = vi.fn().mockResolvedValue({
      data: { id: 'test-user-id', gemini_api_key: 'encrypted-key' },
      error: null,
    })

    const questionUpdateMock = vi.fn().mockReturnValue({
      eq: vi.fn().mockReturnValue({
        eq: vi.fn().mockResolvedValue({ error: null }),
      }),
    })

    const interviewUpdateMock = vi.fn().mockReturnValue({
      eq: vi.fn().mockReturnValue({
        eq: vi.fn().mockResolvedValue({ error: null }),
      }),
    })

    const mockSupabase = {
      from: vi.fn().mockImplementation((table: string) => {
        if (table === 'interviews') {
          return {
            select: vi.fn().mockReturnValue({ eq: vi.fn().mockReturnValue({ eq: vi.fn().mockReturnValue({ single: interviewSingleMock }) }) }),
            update: interviewUpdateMock,
          }
        }
        if (table === 'profiles') {
          return { select: vi.fn().mockReturnValue({ eq: vi.fn().mockReturnValue({ single: profileSingleMock }) }) }
        }
        if (table === 'interview_questions') {
          return { update: questionUpdateMock }
        }
        return {}
      }),
    }

    vi.mocked(createSupabaseServerClient).mockResolvedValue(mockSupabase as any)

    const request = new Request('http://localhost', {
      method: 'POST',
      body: JSON.stringify({
        interviewId: 'int-id',
        questionId: 'q-id',
        questionText: 'What is hydration in React?',
        answerText: 'Hydration is inserting dynamic state into SSR HTML.',
        questionNumber: 1,
        timeTakenSeconds: 30,
      }),
    })

    const res = await POST(request)
    expect(res.status).toBe(200)

    const json = await res.json()
    expect(json.score).toBe(9)
    expect(json.one_line_feedback).toBe('Solid')

    expect(callGemini).toHaveBeenCalled()
    expect(questionUpdateMock).toHaveBeenCalledWith({
      answer_text: 'Hydration is inserting dynamic state into SSR HTML.',
      score: 9,
      score_breakdown: analysisResult.breakdown,
      ai_feedback: 'Solid',
      time_taken_seconds: 30,
    })
    expect(interviewUpdateMock).toHaveBeenCalledWith({
      completed_questions: 1,
      current_question: 1,
    })
  })
})
