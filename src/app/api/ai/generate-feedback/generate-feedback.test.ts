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

describe('POST /api/ai/generate-feedback Route Handler', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    process.env.NEXT_PUBLIC_MOCK_SUPABASE = 'false'
  })

  it('should compile feedback, invoke Gemini, write to feedback table and close interview status', async () => {
    vi.mocked(getServerUser).mockResolvedValueOnce({ id: 'test-user-id' } as any)
    vi.mocked(decrypt).mockResolvedValueOnce('mock-decrypted-key')

    const feedbackReport = {
      overall_score: 85,
      technical_score: 80,
      communication_score: 90,
      confidence_score: 85,
      problem_solving_score: 85,
      hire_recommendation: 'yes',
      strengths: ['Fast learner'],
      weaknesses: ['Talks too fast'],
      areas_to_focus: [{ area: 'Pacing', why: 'needs review', resources: [] }],
      recommendations: ['Speak slower'],
      summary: 'Overall good',
    }
    vi.mocked(callGemini).mockResolvedValueOnce(JSON.stringify(feedbackReport))

    // Supabase query mocks
    const interviewSingleMock = vi.fn().mockResolvedValue({
      data: { id: 'int-id', target_role: 'Engineer', difficulty: 'senior', interview_type: 'technical', started_at: new Date(Date.now() - 300000).toISOString() },
      error: null,
    })

    const questionsOrderMock = vi.fn().mockResolvedValue({
      data: [{ id: 'q-id', question_number: 1, question_text: 'Q1', answer_text: 'A1', score: 8 }],
      error: null,
    })

    const profileSingleMock = vi.fn().mockResolvedValue({
      data: { id: 'test-user-id', gemini_api_key: 'encrypted-key' },
      error: null,
    })

    const feedbackInsertMock = vi.fn().mockResolvedValue({ error: null })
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
          return { select: vi.fn().mockReturnValue({ eq: vi.fn().mockReturnValue({ eq: vi.fn().mockReturnValue({ order: questionsOrderMock }) }) }) }
        }
        if (table === 'interview_feedback') {
          return { insert: feedbackInsertMock }
        }
        return {}
      }),
    }

    vi.mocked(createSupabaseServerClient).mockResolvedValue(mockSupabase as any)

    const request = new Request('http://localhost', {
      method: 'POST',
      body: JSON.stringify({ interviewId: 'int-id' }),
    })

    const res = await POST(request)
    expect(res.status).toBe(200)

    const json = await res.json()
    expect(json.overall_score).toBe(85)
    expect(json.hire_recommendation).toBe('yes')

    expect(callGemini).toHaveBeenCalled()
    expect(feedbackInsertMock).toHaveBeenCalledWith({
      interview_id: 'int-id',
      user_id: 'test-user-id',
      overall_score: 85,
      technical_score: 80,
      communication_score: 90,
      confidence_score: 85,
      problem_solving_score: 85,
      strengths: ['Fast learner'],
      weaknesses: ['Talks too fast'],
      areas_to_focus: feedbackReport.areas_to_focus,
      recommendations: ['Speak slower'],
      summary: 'Overall good',
      hire_recommendation: 'yes',
    })
    expect(interviewUpdateMock).toHaveBeenCalledWith({
      status: 'completed',
      completed_at: expect.any(String),
      duration_seconds: expect.any(Number),
    })
  })

  it('should list chunk files, concatenate them, upload the combined file, clean up chunks, and save path in interview update payload', async () => {
    vi.mocked(getServerUser).mockResolvedValueOnce({ id: 'test-user-id' } as any)
    vi.mocked(decrypt).mockResolvedValueOnce('mock-decrypted-key')
    vi.mocked(callGemini).mockResolvedValueOnce(JSON.stringify({}))

    // Supabase DB query mocks
    const interviewSingleMock = vi.fn().mockResolvedValue({
      data: { id: 'int-id', target_role: 'Engineer', difficulty: 'senior', interview_type: 'technical', started_at: new Date(Date.now() - 300000).toISOString() },
      error: null,
    })
    const questionsOrderMock = vi.fn().mockResolvedValue({ data: [], error: null })
    const profileSingleMock = vi.fn().mockResolvedValue({ data: { gemini_api_key: 'encrypted-key' }, error: null })
    const feedbackInsertMock = vi.fn().mockResolvedValue({ error: null })
    const interviewUpdateMock = vi.fn().mockReturnValue({
      eq: vi.fn().mockReturnValue({
        eq: vi.fn().mockResolvedValue({ error: null }),
      }),
    })

    // Supabase Storage mocks
    const listMock = vi.fn().mockResolvedValue({
      data: [
        { name: 'chunk-000.webm' },
        { name: 'chunk-001.webm' },
      ],
      error: null,
    })
    const downloadMock = vi.fn().mockImplementation((path: string) => {
      return {
        data: new Blob([`content-of-${path}`]),
        error: null,
      }
    })
    const uploadMock = vi.fn().mockResolvedValue({ error: null })
    const removeMock = vi.fn().mockResolvedValue({ error: null })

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
          return { select: vi.fn().mockReturnValue({ eq: vi.fn().mockReturnValue({ eq: vi.fn().mockReturnValue({ order: questionsOrderMock }) }) }) }
        }
        if (table === 'interview_feedback') {
          return { insert: feedbackInsertMock }
        }
        return {}
      }),
      storage: {
        from: vi.fn().mockReturnValue({
          list: listMock,
          download: downloadMock,
          upload: uploadMock,
          remove: removeMock,
        }),
      },
    }

    vi.mocked(createSupabaseServerClient).mockResolvedValue(mockSupabase as any)

    const request = new Request('http://localhost', {
      method: 'POST',
      body: JSON.stringify({ interviewId: 'int-id' }),
    })

    const res = await POST(request)
    expect(res.status).toBe(200)

    // Verify storage chunks listed
    expect(listMock).toHaveBeenCalledWith('test-user-id/int-id')
    // Verify chunks downloaded
    expect(downloadMock).toHaveBeenCalledWith('test-user-id/int-id/chunk-000.webm')
    expect(downloadMock).toHaveBeenCalledWith('test-user-id/int-id/chunk-001.webm')
    // Verify full file uploaded
    expect(uploadMock).toHaveBeenCalledWith(
      'test-user-id/int-id/full.webm',
      expect.any(Buffer),
      expect.objectContaining({ contentType: 'video/webm' })
    )
    // Verify chunks removed
    expect(removeMock).toHaveBeenCalledWith([
      'test-user-id/int-id/chunk-000.webm',
      'test-user-id/int-id/chunk-001.webm',
    ])
    // Verify interview record updated with the recording path
    expect(interviewUpdateMock).toHaveBeenCalledWith({
      status: 'completed',
      completed_at: expect.any(String),
      duration_seconds: expect.any(Number),
      recording_path: 'test-user-id/int-id/full.webm',
    })
  })
})
