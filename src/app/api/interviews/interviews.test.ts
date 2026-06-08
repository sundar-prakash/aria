import { describe, it, expect, vi, beforeEach } from 'vitest'
import { GET, POST } from './route'
import { GET as GET_SINGLE, PATCH } from './[id]/route'
import { POST as LOG_CHEAT } from './[id]/cheat/route'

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

describe('Interviews Route Handlers', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    process.env.NEXT_PUBLIC_MOCK_SUPABASE = 'false'
  })

  describe('GET /api/interviews', () => {
    it('should return 401 if unauthorized', async () => {
      vi.mocked(getServerUser).mockResolvedValueOnce(null)
      const res = await GET()
      expect(res.status).toBe(401)
    })

    it('should return all user interviews', async () => {
      vi.mocked(getServerUser).mockResolvedValueOnce({ id: 'test-user-id' } as any)
      const mockInterviews = [{ id: 'int-1', target_role: 'Engineer' }]

      const orderMock = vi.fn().mockResolvedValueOnce({ data: mockInterviews, error: null })
      const eqMock = vi.fn().mockReturnValue({ order: orderMock })
      const selectMock = vi.fn().mockReturnValue({ eq: eqMock })
      const mockSupabase = { from: vi.fn().mockReturnValue({ select: selectMock }) }
      vi.mocked(createSupabaseServerClient).mockResolvedValueOnce(mockSupabase as any)

      const res = await GET()
      expect(res.status).toBe(200)
      const json = await res.json()
      expect(json.interviews).toEqual(mockInterviews)
    })
  })

  describe('POST /api/interviews', () => {
    it('should pre-generate questions using Gemini and insert them', async () => {
      vi.mocked(getServerUser).mockResolvedValueOnce({ id: 'test-user-id' } as any)
      vi.mocked(decrypt).mockResolvedValueOnce('mock-decrypted-key')
      
      const geminiQuestionsJson = JSON.stringify([
        { text: 'Question 1', type: 'technical' },
        { text: 'Question 2', type: 'behavioral' },
        { text: 'Question 3', type: 'technical' },
        { text: 'Question 4', type: 'technical' },
        { text: 'Question 5', type: 'behavioral' },
      ])
      vi.mocked(callGemini).mockResolvedValueOnce(geminiQuestionsJson)

      const profileSingleMock = vi.fn().mockResolvedValue({
        data: { id: 'test-user-id', gemini_api_key: 'encrypted-key', target_role: 'Engineer' },
        error: null,
      })

      const interviewInsertMock = vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          single: vi.fn().mockResolvedValue({ data: { id: 'new-interview-id' }, error: null }),
        }),
      })

      const questionsInsertMock = vi.fn().mockResolvedValue({ error: null })

      const mockSupabase = {
        from: vi.fn().mockImplementation((table: string) => {
          if (table === 'profiles') {
            return { select: vi.fn().mockReturnValue({ eq: vi.fn().mockReturnValue({ single: profileSingleMock }) }) }
          }
          if (table === 'interviews') {
            return { insert: interviewInsertMock }
          }
          if (table === 'interview_questions') {
            return { insert: questionsInsertMock }
          }
          return {}
        }),
      }

      vi.mocked(createSupabaseServerClient).mockResolvedValue(mockSupabase as any)

      const request = new Request('http://localhost/api/interviews', {
        method: 'POST',
        body: JSON.stringify({
          target_role: 'Senior React Developer',
          interview_type: 'technical',
          difficulty: 'senior',
          total_questions: 5,
        }),
      })

      const res = await POST(request)
      expect(res.status).toBe(200)
      const json = await res.json()
      expect(json.interviewId).toBe('new-interview-id')
      expect(callGemini).toHaveBeenCalled()
      expect(questionsInsertMock).toHaveBeenCalledTimes(5)
    })

    it('should use custom pre-selected questions if provided', async () => {
      vi.mocked(getServerUser).mockResolvedValueOnce({ id: 'test-user-id' } as any)

      const profileSingleMock = vi.fn().mockResolvedValue({
        data: { id: 'test-user-id', gemini_api_key: 'encrypted-key', target_role: 'Engineer' },
        error: null,
      })

      const interviewInsertMock = vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          single: vi.fn().mockResolvedValue({ data: { id: 'new-interview-id' }, error: null }),
        }),
      })

      const questionsInsertMock = vi.fn().mockResolvedValue({ error: null })

      const mockSupabase = {
        from: vi.fn().mockImplementation((table: string) => {
          if (table === 'profiles') {
            return { select: vi.fn().mockReturnValue({ eq: vi.fn().mockReturnValue({ single: profileSingleMock }) }) }
          }
          if (table === 'interviews') {
            return { insert: interviewInsertMock }
          }
          if (table === 'interview_questions') {
            return { insert: questionsInsertMock }
          }
          return {}
        }),
      }

      vi.mocked(createSupabaseServerClient).mockResolvedValue(mockSupabase as any)

      const request = new Request('http://localhost/api/interviews', {
        method: 'POST',
        body: JSON.stringify({
          target_role: 'Custom Practice',
          interview_type: 'mixed',
          difficulty: 'mid',
          total_questions: 3,
          customQuestions: ['Custom Q1', 'Custom Q2', 'Custom Q3'],
        }),
      })

      const res = await POST(request)
      expect(res.status).toBe(200)
      const json = await res.json()
      expect(json.interviewId).toBe('new-interview-id')
      expect(questionsInsertMock).toHaveBeenCalledTimes(3)
    })
  })

  describe('GET /api/interviews/[id]', () => {
    it('should retrieve single interview with pre-sorted questions', async () => {
      vi.mocked(getServerUser).mockResolvedValueOnce({ id: 'test-user-id' } as any)

      const interviewSingleMock = vi.fn().mockResolvedValue({
        data: { id: 'int-id', target_role: 'Manager' },
        error: null,
      })
      const questionsOrderMock = vi.fn().mockResolvedValue({
        data: [{ id: 'q-1', question_text: 'Q1' }],
        error: null,
      })

      const mockSupabase = {
        from: vi.fn().mockImplementation((table: string) => {
          if (table === 'interviews') {
            return {
              select: vi.fn().mockReturnValue({
                eq: vi.fn().mockReturnValue({
                  eq: vi.fn().mockReturnValue({
                    single: interviewSingleMock,
                  }),
                }),
              }),
            }
          }
          if (table === 'interview_questions') {
            return {
              select: vi.fn().mockReturnValue({
                eq: vi.fn().mockReturnValue({
                  eq: vi.fn().mockReturnValue({
                    order: questionsOrderMock,
                  }),
                }),
              }),
            }
          }
          return {}
        }),
      }

      vi.mocked(createSupabaseServerClient).mockResolvedValueOnce(mockSupabase as any)

      const res = await GET_SINGLE(new Request('http://localhost'), {
        params: Promise.resolve({ id: 'int-id' }),
      })

      expect(res.status).toBe(200)
      const json = await res.json()
      expect(json.interview.id).toBe('int-id')
      expect(json.questions[0].id).toBe('q-1')
    })
  })

  describe('PATCH /api/interviews/[id]', () => {
    it('should patch interview fields', async () => {
      vi.mocked(getServerUser).mockResolvedValueOnce({ id: 'test-user-id' } as any)

      const updateMock = vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            select: vi.fn().mockReturnValue({
              single: vi.fn().mockResolvedValue({
                data: { id: 'int-id', status: 'in_progress' },
                error: null,
              }),
            }),
          }),
        }),
      })

      const mockSupabase = {
        from: vi.fn().mockImplementation((table: string) => {
          if (table === 'interviews') {
            return { update: updateMock }
          }
          return {}
        }),
      }

      vi.mocked(createSupabaseServerClient).mockResolvedValueOnce(mockSupabase as any)

      const request = new Request('http://localhost', {
        method: 'PATCH',
        body: JSON.stringify({ status: 'in_progress' }),
      })

      const res = await PATCH(request, {
        params: Promise.resolve({ id: 'int-id' }),
      })

      expect(res.status).toBe(200)
      const json = await res.json()
      expect(json.interview.status).toBe('in_progress')
    })
  })

  describe('POST /api/interviews/[id]/cheat', () => {
    it('should log anti-cheat event to database', async () => {
      vi.mocked(getServerUser).mockResolvedValueOnce({ id: 'test-user-id' } as any)

      const insertMock = vi.fn().mockResolvedValue({ error: null })
      const mockSupabase = {
        from: vi.fn().mockImplementation((table: string) => {
          if (table === 'anti_cheat_events') {
            return { insert: insertMock }
          }
          return {}
        }),
      }

      vi.mocked(createSupabaseServerClient).mockResolvedValueOnce(mockSupabase as any)

      const request = new Request('http://localhost', {
        method: 'POST',
        body: JSON.stringify({ eventType: 'tab_switch', severity: 'critical', questionNumber: 1 }),
      })

      const res = await LOG_CHEAT(request, {
        params: Promise.resolve({ id: 'int-id' }),
      })

      expect(res.status).toBe(200)
      const json = await res.json()
      expect(json.success).toBe(true)
      expect(insertMock).toHaveBeenCalledWith({
        interview_id: 'int-id',
        user_id: 'test-user-id',
        event_type: 'tab_switch',
        severity: 'critical',
        question_number: 1,
      })
    })
  })
})
