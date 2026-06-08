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

// Mock pdf-utils
vi.mock('@/lib/ai/pdf-utils', () => ({
  extractPDFText: vi.fn(),
}))

// Mock resume-parser
vi.mock('@/lib/ai/resume-parser', () => ({
  parseResumeWithGemini: vi.fn(),
  callGemini: vi.fn(),
}))

import { getServerUser, createSupabaseServerClient } from '@/lib/supabase/server'
import { decrypt } from '@/lib/encryption'
import { extractPDFText } from '@/lib/ai/pdf-utils'
import { parseResumeWithGemini, callGemini } from '@/lib/ai/resume-parser'

describe('POST /api/ai/parse-resume Route Handler', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should return 400 if request body is invalid', async () => {
    vi.mocked(getServerUser).mockResolvedValueOnce({ id: 'test-user-id' } as any)
    const request = new Request('http://localhost/api/ai/parse-resume', {
      method: 'POST',
      body: JSON.stringify({}),
    })
    const response = await POST(request)
    expect(response.status).toBe(400)
    const json = await response.json()
    expect(json.error).toBe('Invalid request')
  })

  it('should return 401 if unauthorized', async () => {
    vi.mocked(getServerUser).mockResolvedValueOnce(null)
    const request = new Request('http://localhost/api/ai/parse-resume', {
      method: 'POST',
      body: JSON.stringify({ resumeId: '307eb8b1-4f11-4770-b749-2e7838bfb6fe', storagePath: 'test.pdf' }),
    })
    const response = await POST(request)
    expect(response.status).toBe(401)
  })

  it('should return 400 if profile has no Gemini API key configured', async () => {
    vi.mocked(getServerUser).mockResolvedValueOnce({ id: 'test-user-id' } as any)
    
    const singleMock = vi.fn().mockResolvedValue({
      data: { id: 'test-user-id', gemini_api_key: null },
      error: null,
    })
    const updateMock = vi.fn().mockReturnValue({
      eq: vi.fn().mockResolvedValue({ error: null }),
    })

    const mockSupabase = {
      from: vi.fn().mockImplementation((table: string) => {
        if (table === 'profiles') {
          return { select: vi.fn().mockReturnValue({ eq: vi.fn().mockReturnValue({ single: singleMock }) }) }
        }
        if (table === 'resumes') {
          return { update: updateMock }
        }
        return {}
      }),
    }

    vi.mocked(createSupabaseServerClient).mockResolvedValueOnce(mockSupabase as any)

    const request = new Request('http://localhost/api/ai/parse-resume', {
      method: 'POST',
      body: JSON.stringify({ resumeId: '307eb8b1-4f11-4770-b749-2e7838bfb6fe', storagePath: 'test.pdf' }),
    })

    const response = await POST(request)
    expect(response.status).toBe(400)
    const json = await response.json()
    expect(json.error).toBe('Gemini API key not configured')
    expect(updateMock).toHaveBeenCalledWith({ parse_status: 'failed' })
  })

  it('should process parsing, Gemini ATS score, and return 200 on success', async () => {
    vi.mocked(getServerUser).mockResolvedValueOnce({ id: 'test-user-id' } as any)
    vi.mocked(decrypt).mockResolvedValueOnce('decrypted-gemini-key')
    vi.mocked(extractPDFText).mockResolvedValueOnce('Raw PDF resume text extracted')
    
    const parsedResumeContent = {
      contact: {
        name: 'Ravi Kumar',
        email: 'ravi@example.com',
        phone: '+919999999999',
        location: 'Bangalore, India',
        linkedin: 'linkedin.com/in/ravi',
        github: 'github.com/ravi',
      },
      summary: 'Experienced developer',
      education: [],
      experience: [],
      skills: {
        technical: ['React', 'TypeScript'],
        soft: [],
        tools: [],
        languages: [],
      },
      projects: [],
      certifications: [],
      achievements: [],
    }
    vi.mocked(parseResumeWithGemini).mockResolvedValueOnce(parsedResumeContent)

    const atsScoreResult = {
      overall_score: 85,
      breakdown: {
        skills_match: 90,
        experience_relevance: 80,
      },
      suggestions: ['Add more metrics to your experience section.'],
    }
    vi.mocked(callGemini).mockResolvedValueOnce(JSON.stringify(atsScoreResult))

    const downloadMock = vi.fn().mockResolvedValue({
      data: { arrayBuffer: async () => new ArrayBuffer(8) },
      error: null,
    })

    const profileSingleMock = vi.fn().mockResolvedValue({
      data: { id: 'test-user-id', gemini_api_key: 'encrypted-key', target_role: 'Frontend Developer' },
      error: null,
    })

    const resumeUpdateMock = vi.fn().mockReturnValue({
      eq: vi.fn().mockResolvedValue({ error: null }),
    })

    const mockSupabase = {
      storage: {
        from: vi.fn().mockReturnValue({
          download: downloadMock,
        }),
      },
      from: vi.fn().mockImplementation((table: string) => {
        if (table === 'profiles') {
          return { select: vi.fn().mockReturnValue({ eq: vi.fn().mockReturnValue({ single: profileSingleMock }) }) }
        }
        if (table === 'resumes') {
          return { update: resumeUpdateMock }
        }
        return {}
      }),
    }

    vi.mocked(createSupabaseServerClient).mockResolvedValueOnce(mockSupabase as any)

    const request = new Request('http://localhost/api/ai/parse-resume', {
      method: 'POST',
      body: JSON.stringify({ resumeId: '307eb8b1-4f11-4770-b749-2e7838bfb6fe', storagePath: 'test.pdf' }),
    })

    const response = await POST(request)
    expect(response.status).toBe(200)

    const json = await response.json()
    expect(json.success).toBe(true)
    expect(json.resumeId).toBe('307eb8b1-4f11-4770-b749-2e7838bfb6fe')

    // Verify storage was downloaded
    expect(downloadMock).toHaveBeenCalledWith('test.pdf')
    // Verify Gemini parser and scorer were called
    expect(parseResumeWithGemini).toHaveBeenCalledWith('decrypted-gemini-key', 'Raw PDF resume text extracted')
    expect(callGemini).toHaveBeenCalled()
    // Verify update was called twice: once for parsed text, once for ATS result
    expect(resumeUpdateMock).toHaveBeenCalledTimes(2)
  })

  it('should fall back to local ATS score calculation if callGemini fails', async () => {
    vi.mocked(getServerUser).mockResolvedValueOnce({ id: 'test-user-id' } as any)
    vi.mocked(decrypt).mockResolvedValueOnce('decrypted-gemini-key')
    vi.mocked(extractPDFText).mockResolvedValueOnce('Raw PDF resume text')
    
    const parsedResumeContent = {
      contact: {
        name: 'Ravi Kumar',
        email: 'ravi@example.com',
        phone: '+919999999999',
        location: 'Bangalore, India',
        linkedin: 'linkedin.com/in/ravi',
        github: 'github.com/ravi',
      },
      summary: 'Experienced developer',
      education: [],
      experience: [],
      skills: {
        technical: ['React', 'TypeScript'],
        soft: [],
        tools: [],
        languages: [],
      },
      projects: [],
      certifications: [],
      achievements: [],
    }
    vi.mocked(parseResumeWithGemini).mockResolvedValueOnce(parsedResumeContent)

    // Make callGemini throw an error to trigger fallback
    vi.mocked(callGemini).mockRejectedValueOnce(new Error('Gemini API limit exceeded'))

    const downloadMock = vi.fn().mockResolvedValue({
      data: { arrayBuffer: async () => new ArrayBuffer(8) },
      error: null,
    })

    const profileSingleMock = vi.fn().mockResolvedValue({
      data: { id: 'test-user-id', gemini_api_key: 'encrypted-key', target_role: 'Frontend Developer', skills: ['React'] },
      error: null,
    })

    const resumeUpdateMock = vi.fn().mockReturnValue({
      eq: vi.fn().mockResolvedValue({ error: null }),
    })

    const mockSupabase = {
      storage: {
        from: vi.fn().mockReturnValue({
          download: downloadMock,
        }),
      },
      from: vi.fn().mockImplementation((table: string) => {
        if (table === 'profiles') {
          return { select: vi.fn().mockReturnValue({ eq: vi.fn().mockReturnValue({ single: profileSingleMock }) }) }
        }
        if (table === 'resumes') {
          return { update: resumeUpdateMock }
        }
        return {}
      }),
    }

    vi.mocked(createSupabaseServerClient).mockResolvedValueOnce(mockSupabase as any)

    const request = new Request('http://localhost/api/ai/parse-resume', {
      method: 'POST',
      body: JSON.stringify({ resumeId: '307eb8b1-4f11-4770-b749-2e7838bfb6fe', storagePath: 'test.pdf' }),
    })

    const response = await POST(request)
    expect(response.status).toBe(200)

    const json = await response.json()
    expect(json.success).toBe(true)
    
    // Check that we fell back and saved the results
    expect(resumeUpdateMock).toHaveBeenLastCalledWith({
      ats_score: expect.any(Number),
      ats_breakdown: expect.any(Object),
      ats_suggestions: expect.any(Array),
      parse_status: 'done',
    })
  })
})
