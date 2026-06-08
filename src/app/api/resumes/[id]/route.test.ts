import { describe, it, expect, vi, beforeEach } from 'vitest'
import { DELETE } from './route'

// Mock server auth/client helpers
vi.mock('@/lib/supabase/server', () => ({
  getServerUser: vi.fn(),
  createSupabaseServerClient: vi.fn(),
}))

import { getServerUser, createSupabaseServerClient } from '@/lib/supabase/server'

describe('DELETE /api/resumes/[id] Route Handler', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should return 401 if unauthorized', async () => {
    vi.mocked(getServerUser).mockResolvedValueOnce(null)
    const request = new Request('http://localhost/api/resumes/mock-id', {
      method: 'DELETE',
    })
    const response = await DELETE(request, { params: Promise.resolve({ id: 'mock-id' }) })
    expect(response.status).toBe(401)
  })

  it('should return 404 if resume not found or not owned', async () => {
    vi.mocked(getServerUser).mockResolvedValueOnce({ id: 'test-user-id' } as any)

    const singleMock = vi.fn().mockResolvedValue({ data: null, error: { message: 'Not found' } })
    const eqMock = vi.fn().mockReturnValue({
      eq: vi.fn().mockReturnValue({
        single: singleMock,
      }),
    })

    const mockSupabase = {
      from: vi.fn().mockImplementation((table: string) => {
        if (table === 'resumes') {
          return {
            select: vi.fn().mockReturnValue({
              eq: eqMock,
            }),
          }
        }
        return {}
      }),
    }

    vi.mocked(createSupabaseServerClient).mockResolvedValueOnce(mockSupabase as any)

    const request = new Request('http://localhost/api/resumes/mock-id', {
      method: 'DELETE',
    })
    const response = await DELETE(request, { params: Promise.resolve({ id: 'mock-id' }) })
    expect(response.status).toBe(404)
  })

  it('should delete file from storage, delete from DB, set new active resume and return 200 on success', async () => {
    vi.mocked(getServerUser).mockResolvedValueOnce({ id: 'test-user-id' } as any)

    const mockResume = {
      id: 'mock-id',
      user_id: 'test-user-id',
      storage_path: 'test-user-id/mock-id.pdf',
      is_active: true,
    }

    const removeStorageMock = vi.fn().mockResolvedValue({ data: [], error: null })
    const deleteDbMock = vi.fn().mockReturnValue({
      eq: vi.fn().mockResolvedValue({ error: null }),
    })
    const updateDbMock = vi.fn().mockReturnValue({
      eq: vi.fn().mockResolvedValue({ error: null }),
    })

    const selectMock = vi.fn().mockImplementation((projection?: string) => {
      const builder: any = {}
      builder.eq = vi.fn().mockReturnValue(builder)
      builder.order = vi.fn().mockReturnValue(builder)

      if (projection === 'id') {
        builder.limit = vi.fn().mockResolvedValue({ data: [{ id: 'remaining-id' }], error: null })
      } else {
        builder.single = vi.fn().mockResolvedValue({ data: mockResume, error: null })
      }
      return builder
    })

    const mockSupabase = {
      from: vi.fn().mockImplementation((table: string) => {
        if (table === 'resumes') {
          return {
            select: selectMock,
            delete: deleteDbMock,
            update: updateDbMock,
          }
        }
        return {}
      }),
      storage: {
        from: vi.fn().mockReturnValue({
          remove: removeStorageMock,
        }),
      },
    }

    vi.mocked(createSupabaseServerClient).mockResolvedValueOnce(mockSupabase as any)

    const request = new Request('http://localhost/api/resumes/mock-id', {
      method: 'DELETE',
    })
    const response = await DELETE(request, { params: Promise.resolve({ id: 'mock-id' }) })
    expect(response.status).toBe(200)

    const json = await response.json()
    expect(json.success).toBe(true)

    // Verify storage file deletion
    expect(removeStorageMock).toHaveBeenCalledWith(['test-user-id/mock-id.pdf'])
    // Verify DB delete
    expect(deleteDbMock).toHaveBeenCalled()
    // Verify next resume activated
    expect(updateDbMock).toHaveBeenCalledWith({ is_active: true })
  })
})
