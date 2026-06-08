import { describe, it, expect, vi, beforeEach } from 'vitest'
import { POST } from './route'

// Mock Supabase Server helpers
vi.mock('@/lib/supabase/server', () => ({
  getServerUser: vi.fn(),
  createSupabaseServerClient: vi.fn(),
}))

// Mock encryption utilities
vi.mock('@/lib/encryption', () => ({
  decrypt: vi.fn().mockResolvedValue('fake-decrypted-api-key'),
  encrypt: vi.fn(),
}))

// Mock callGemini helper
vi.mock('@/lib/ai/resume-parser', () => ({
  callGemini: vi.fn(),
  parseResumeWithGemini: vi.fn(),
}))

import { getServerUser, createSupabaseServerClient } from '@/lib/supabase/server'
import { callGemini } from '@/lib/ai/resume-parser'

describe('POST /api/ai/ats-check Route Handler', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    process.env.ARIA_ENCRYPTION_KEY = '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef'
  })

  it('should return 401 if unauthorized', async () => {
    vi.mocked(getServerUser).mockResolvedValueOnce(null)

    const request = new Request('http://localhost/api/ai/ats-check', {
      method: 'POST',
      body: JSON.stringify({ resumeId: 'e81404c0-43db-44ea-b9a3-5c743acb4ee3' }),
    })

    const response = await POST(request)
    expect(response.status).toBe(401)
  })

  it('should return 400 if body is invalid', async () => {
    vi.mocked(getServerUser).mockResolvedValueOnce({ id: 'test-user-id', email: 'test@example.com' } as any)

    const request = new Request('http://localhost/api/ai/ats-check', {
      method: 'POST',
      body: JSON.stringify({ invalidField: 'test' }),
    })

    const response = await POST(request)
    expect(response.status).toBe(400)
  })

  it('should run Gemini check and return ATS results on success', async () => {
    // 1. Mock user session
    vi.mocked(getServerUser).mockResolvedValueOnce({ id: 'test-user-id', email: 'test@example.com' } as any)

    // 2. Mock database selects & updates
    const mockResume = {
      id: 'e81404c0-43db-44ea-b9a3-5c743acb4ee3',
      user_id: 'test-user-id',
      file_name: 'test.pdf',
      parsed_content: {
        contact: { name: 'Jane Doe', email: 'jane@example.com', phone: '123' },
        summary: 'Dev with 3 years experience.',
        education: [],
        experience: [],
        skills: { technical: ['React'], soft: [], tools: [], languages: [] },
        projects: [],
        certifications: [],
        achievements: [],
      },
      ats_score: null,
      ats_breakdown: null,
      ats_suggestions: null,
      parse_status: 'pending',
    }

    const mockProfile = {
      id: 'test-user-id',
      gemini_api_key: 'encrypted-api-key',
      skills: ['React', 'Node.js'],
      target_role: 'Software Engineer',
    }

    // Setup nested builders for Supabase mock client
    const singleMock = vi.fn().mockImplementation(() => {
      return {
        single: () => Promise.resolve({ data: mockResume, error: null }),
      }
    })
    const eqMock = vi.fn().mockImplementation(() => {
      return {
        eq: singleMock,
      }
    })
    const selectMock = vi.fn().mockImplementation((table: string) => {
      if (table === 'resumes') {
        return {
          select: () => ({
            eq: () => ({
              eq: () => ({
                single: () => Promise.resolve({ data: mockResume, error: null }),
              }),
            }),
          }),
        }
      }
      if (table === 'profiles') {
        return {
          select: () => ({
            eq: () => ({
              single: () => Promise.resolve({ data: mockProfile, error: null }),
            }),
          }),
        }
      }
      return {}
    })

    const updateMock = vi.fn().mockImplementation(() => {
      return {
        eq: () => Promise.resolve({ error: null }),
      }
    })

    const mockSupabase = {
      from: vi.fn().mockImplementation((table: string) => {
        if (table === 'resumes') {
          return {
            select: () => ({
              eq: () => ({
                eq: () => ({
                  single: () => Promise.resolve({ data: mockResume, error: null }),
                }),
              }),
            }),
            update: updateMock,
          }
        }
        if (table === 'profiles') {
          return {
            select: () => ({
              eq: () => ({
                single: () => Promise.resolve({ data: mockProfile, error: null }),
              }),
            }),
          }
        }
        return {}
      }),
    }

    vi.mocked(createSupabaseServerClient).mockResolvedValueOnce(mockSupabase as any)

    // 3. Mock callGemini returning json content
    const mockGeminiOutput = JSON.stringify({
      overall_score: 85,
      breakdown: {
        contact: 10,
        summary: 10,
        keywords: 20,
        experience: 15,
        education: 10,
        skills: 10,
        formatting: 10,
      },
      suggestions: [
        { type: 'add', priority: 'high', section: 'experience', message: 'Add details.' },
      ],
    })
    vi.mocked(callGemini).mockResolvedValueOnce(mockGeminiOutput)

    // 4. Execute route handler
    const request = new Request('http://localhost/api/ai/ats-check', {
      method: 'POST',
      body: JSON.stringify({ resumeId: 'e81404c0-43db-44ea-b9a3-5c743acb4ee3' }),
    })

    const response = await POST(request)
    expect(response.status).toBe(200)

    const json = await response.json()
    expect(json.score).toBe(85)
    expect(json.breakdown.keywords).toBe(20)
    expect(json.suggestions[0].message).toBe('Add details.')

    // Verify database update call
    expect(updateMock).toHaveBeenCalled()
  })

  it('should fall back to local rules-based calculator if no API key is set', async () => {
    vi.mocked(getServerUser).mockResolvedValueOnce({ id: 'test-user-id', email: 'test@example.com' } as any)

    const mockResume = {
      id: 'e81404c0-43db-44ea-b9a3-5c743acb4ee3',
      user_id: 'test-user-id',
      file_name: 'test.pdf',
      parsed_content: {
        contact: { name: 'Jane Doe', email: '', phone: '' },
        summary: '',
        education: [],
        experience: [],
        skills: { technical: [], soft: [], tools: [], languages: [] },
        projects: [],
        certifications: [],
        achievements: [],
      },
      ats_score: null,
      ats_breakdown: null,
      ats_suggestions: null,
      parse_status: 'pending',
    }

    const mockProfile = {
      id: 'test-user-id',
      gemini_api_key: null, // No key configured!
      skills: [],
      target_role: 'Software Engineer',
    }

    const updateMock = vi.fn().mockImplementation(() => {
      return {
        eq: () => Promise.resolve({ error: null }),
      }
    })

    const mockSupabase = {
      from: vi.fn().mockImplementation((table: string) => {
        if (table === 'resumes') {
          return {
            select: () => ({
              eq: () => ({
                eq: () => ({
                  single: () => Promise.resolve({ data: mockResume, error: null }),
                }),
              }),
            }),
            update: updateMock,
          }
        }
        if (table === 'profiles') {
          return {
            select: () => ({
              eq: () => ({
                single: () => Promise.resolve({ data: mockProfile, error: null }),
              }),
            }),
          }
        }
        return {}
      }),
    }

    vi.mocked(createSupabaseServerClient).mockResolvedValueOnce(mockSupabase as any)

    const request = new Request('http://localhost/api/ai/ats-check', {
      method: 'POST',
      body: JSON.stringify({ resumeId: 'e81404c0-43db-44ea-b9a3-5c743acb4ee3' }),
    })

    const response = await POST(request)
    expect(response.status).toBe(200)

    const json = await response.json()
    // Minimal contact (only name = 2), formatting = 2, empty skills = 25 => overall score = 29
    expect(json.score).toBe(29)
    expect(json.breakdown.contact).toBe(2)
    expect(updateMock).toHaveBeenCalled()
  })
})
