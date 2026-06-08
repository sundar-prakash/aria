import { describe, it, expect, vi, beforeEach } from 'vitest'
import { POST } from './route'

// Mock server auth/client helpers
vi.mock('@/lib/supabase/server', () => ({
  getServerUser: vi.fn(),
  createSupabaseServerClient: vi.fn(),
}))

import { getServerUser, createSupabaseServerClient } from '@/lib/supabase/server'

describe('POST /api/recordings/upload Route Handler', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should return 401 if unauthorized', async () => {
    vi.mocked(getServerUser).mockResolvedValueOnce(null)
    const request = new Request('http://localhost/api/recordings/upload', {
      method: 'POST',
      body: new FormData(),
    })
    const response = await POST(request)
    expect(response.status).toBe(401)
  })

  it('should return 400 if missing fields', async () => {
    vi.mocked(getServerUser).mockResolvedValue({ id: 'test-user' } as any)
    const formData = new FormData()

    const request = new Request('http://localhost/api/recordings/upload', {
      method: 'POST',
      body: formData,
    })
    request.formData = async () => formData

    const response = await POST(request)
    expect(response.status).toBe(400)
    const json = await response.json()
    expect(json.error).toMatch(/Missing required fields/)
  })

  it('should return 400 if interview is not found or unauthorized', async () => {
    vi.mocked(getServerUser).mockResolvedValue({ id: 'test-user' } as any)
    const singleMock = vi.fn().mockResolvedValue({ data: null, error: new Error('not found') })
    const eqMock2 = vi.fn().mockReturnValue({ single: singleMock })
    const eqMock1 = vi.fn().mockReturnValue({ eq: eqMock2 })
    const selectMock = vi.fn().mockReturnValue({ eq: eqMock1 })

    const mockSupabase = {
      from: vi.fn().mockImplementation((table: string) => {
        if (table === 'interviews') {
          return { select: selectMock }
        }
        return {}
      }),
    }
    vi.mocked(createSupabaseServerClient).mockResolvedValueOnce(mockSupabase as any)

    const formData = new FormData()
    formData.append('interviewId', 'test-interview-id')
    formData.append('chunkIndex', '0')
    const blob = new Blob(['test-chunk'], { type: 'video/webm' })
    formData.append('file', blob, 'chunk.webm')

    const request = new Request('http://localhost/api/recordings/upload', {
      method: 'POST',
      body: formData,
    })
    request.formData = async () => formData

    const response = await POST(request)
    expect(response.status).toBe(400)
    const json = await response.json()
    expect(json.error).toMatch(/Interview not found or unauthorized/)
  })

  it('should upload chunk to storage and return 200 on success', async () => {
    vi.mocked(getServerUser).mockResolvedValue({ id: 'test-user' } as any)
    
    // DB mock
    const singleMock = vi.fn().mockResolvedValue({ data: { id: 'test-interview-id' }, error: null })
    const eqMock2 = vi.fn().mockReturnValue({ single: singleMock })
    const eqMock1 = vi.fn().mockReturnValue({ eq: eqMock2 })
    const selectMock = vi.fn().mockReturnValue({ eq: eqMock1 })

    // Storage mock
    const uploadMock = vi.fn().mockResolvedValue({ data: { path: 'path' }, error: null })
    const fromStorageMock = vi.fn().mockReturnValue({ upload: uploadMock })

    const mockSupabase = {
      from: vi.fn().mockImplementation((table: string) => {
        if (table === 'interviews') {
          return { select: selectMock }
        }
        return {}
      }),
      storage: {
        from: fromStorageMock,
      },
    }
    vi.mocked(createSupabaseServerClient).mockResolvedValueOnce(mockSupabase as any)

    const formData = new FormData()
    formData.append('interviewId', 'test-interview-id')
    formData.append('chunkIndex', '3')
    const blob = new Blob(['test-chunk-content'], { type: 'video/webm' })
    formData.append('file', blob, 'chunk-003.webm')

    const request = new Request('http://localhost/api/recordings/upload', {
      method: 'POST',
      body: formData,
    })
    request.formData = async () => formData

    const response = await POST(request)
    expect(response.status).toBe(200)
    const json = await response.json()
    expect(json.success).toBe(true)

    expect(fromStorageMock).toHaveBeenCalledWith('recordings')
    expect(uploadMock).toHaveBeenCalledWith(
      'test-user/test-interview-id/chunk-003.webm',
      expect.any(Buffer),
      expect.objectContaining({ contentType: 'video/webm' })
    )
  })
})
