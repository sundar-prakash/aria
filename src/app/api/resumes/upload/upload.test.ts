import { describe, it, expect, vi, beforeEach } from 'vitest'
import { POST } from './route'

// Mock server auth/client helpers
vi.mock('@/lib/supabase/server', () => ({
  getServerUser: vi.fn(),
  createSupabaseServerClient: vi.fn(),
}))

// Mock pdf-utils
vi.mock('@/lib/ai/pdf-utils', () => ({
  validatePDFBuffer: vi.fn(),
  extractPDFText: vi.fn(),
}))

import { getServerUser, createSupabaseServerClient } from '@/lib/supabase/server'

describe('POST /api/resumes/upload Route Handler', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    // Mock global fetch to mimic async parse-resume trigger
    global.fetch = vi.fn().mockResolvedValue({ ok: true })
  })

  it('should return 401 if unauthorized', async () => {
    vi.mocked(getServerUser).mockResolvedValueOnce(null)
    const request = new Request('http://localhost/api/resumes/upload', {
      method: 'POST',
      body: new FormData(),
    })
    const response = await POST(request)
    expect(response.status).toBe(401)
  })

  it('should return 422 if file is missing or not a PDF', async () => {
    vi.mocked(getServerUser).mockResolvedValue({ id: 'test-user-id' } as any)
    const formData = new FormData()
    
    // No file added
    let request = new Request('http://localhost/api/resumes/upload', {
      method: 'POST',
      body: formData,
    })
    request.formData = async () => formData

    let response = await POST(request)
    expect(response.status).toBe(422)
    let json = await response.json()
    expect(json.error).toMatch(/No file provided/)

    // Add wrong file type
    formData.append('file', new Blob(['test'], { type: 'text/plain' }), 'test.txt')
    request = new Request('http://localhost/api/resumes/upload', {
      method: 'POST',
      body: formData,
    })
    request.formData = async () => formData

    response = await POST(request)
    expect(response.status).toBe(422)
    json = await response.json()
    expect(json.error).toMatch(/Only PDF files are accepted/)
  })

  it('should upload file to Supabase storage, deactivate old resumes, create DB record and return 200 on success', async () => {
    vi.mocked(getServerUser).mockResolvedValueOnce({ id: 'test-user-id' } as any)
    
    const uploadMock = vi.fn().mockResolvedValue({ data: { path: 'path' }, error: null })
    const updateMock = vi.fn().mockReturnValue({
      eq: vi.fn().mockResolvedValue({ error: null }),
    })
    const insertMock = vi.fn().mockReturnValue({
      select: vi.fn().mockReturnValue({
        single: vi.fn().mockResolvedValue({ data: { id: 'mock-resume-id' }, error: null }),
      }),
    })

    const mockSupabase = {
      storage: {
        from: vi.fn().mockReturnValue({
          upload: uploadMock,
        }),
      },
      from: vi.fn().mockImplementation((table: string) => {
        if (table === 'resumes') {
          return {
            update: updateMock,
            insert: insertMock,
          }
        }
        return {}
      }),
    }

    vi.mocked(createSupabaseServerClient).mockResolvedValueOnce(mockSupabase as any)

    const formData = new FormData()
    const mockPdfBlob = new Blob(['%PDF-1.4\npdf content'], { type: 'application/pdf' })
    formData.append('file', mockPdfBlob, 'resume.pdf')

    const request = new Request('http://localhost/api/resumes/upload', {
      method: 'POST',
      body: formData,
      headers: {
        cookie: 'mock-cookie',
      },
    })
    request.formData = async () => formData

    const response = await POST(request)
    expect(response.status).toBe(200)

    const json = await response.json()
    expect(json.resumeId).toEqual(expect.any(String))
    expect(json.parseStatus).toBe('processing')

    // Verify storage upload was called
    expect(uploadMock).toHaveBeenCalled()
    // Verify previous resumes deactivated
    expect(updateMock).toHaveBeenCalledWith({ is_active: false })
    // Verify DB insert called
    expect(insertMock).toHaveBeenCalled()
    // Verify parser triggered asynchronously
    expect(global.fetch).toHaveBeenCalled()
  })
})
