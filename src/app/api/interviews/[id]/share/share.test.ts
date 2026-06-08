import { describe, it, expect, vi, beforeEach } from 'vitest'
import { GET, POST } from './route'

vi.mock('@/lib/supabase/server', () => ({
  getServerUser: vi.fn(),
  createSupabaseServerClient: vi.fn(),
}))

import { getServerUser, createSupabaseServerClient } from '@/lib/supabase/server'

describe('Interview Share Route Handlers', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    process.env.NEXT_PUBLIC_MOCK_SUPABASE = 'false'
  })

  describe('GET /api/interviews/[id]/share', () => {
    it('should return 401 if unauthorized', async () => {
      vi.mocked(getServerUser).mockResolvedValueOnce(null)
      const res = await GET(new Request('http://localhost'), {
        params: Promise.resolve({ id: 'test-int-id' }),
      })
      expect(res.status).toBe(401)
    })

    it('should return share status and token', async () => {
      vi.mocked(getServerUser).mockResolvedValueOnce({ id: 'test-user-id' } as any)

      const singleMock = vi.fn().mockResolvedValueOnce({
        data: { is_shared: true, share_token: 'mock-token' },
        error: null,
      })
      const eq2Mock = vi.fn().mockReturnValue({ single: singleMock })
      const eq1Mock = vi.fn().mockReturnValue({ eq: eq2Mock })
      const selectMock = vi.fn().mockReturnValue({ eq: eq1Mock })
      const mockSupabase = {
        from: vi.fn().mockReturnValue({ select: selectMock }),
      }
      vi.mocked(createSupabaseServerClient).mockResolvedValueOnce(mockSupabase as any)

      const res = await GET(new Request('http://localhost'), {
        params: Promise.resolve({ id: 'test-int-id' }),
      })

      expect(res.status).toBe(200)
      const json = await res.json()
      expect(json.isShared).toBe(true)
      expect(json.shareToken).toBe('mock-token')
    })
  })

  describe('POST /api/interviews/[id]/share', () => {
    it('should return 401 if unauthorized', async () => {
      vi.mocked(getServerUser).mockResolvedValueOnce(null)
      const res = await POST(
        new Request('http://localhost', {
          method: 'POST',
          body: JSON.stringify({ isShared: true }),
        }),
        { params: Promise.resolve({ id: 'test-int-id' }) }
      )
      expect(res.status).toBe(401)
    })

    it('should toggle share status to true', async () => {
      vi.mocked(getServerUser).mockResolvedValueOnce({ id: 'test-user-id' } as any)

      const singleMock = vi.fn().mockResolvedValueOnce({
        data: { is_shared: true, share_token: 'mock-token' },
        error: null,
      })
      const selectMock = vi.fn().mockReturnValue({ single: singleMock })
      const eq2Mock = vi.fn().mockReturnValue({ select: selectMock })
      const eq1Mock = vi.fn().mockReturnValue({ eq: eq2Mock })
      const updateMock = vi.fn().mockReturnValue({ eq: eq1Mock })
      
      const mockSupabase = {
        from: vi.fn().mockImplementation((table: string) => {
          if (table === 'interviews') {
            return { update: updateMock }
          }
          return {}
        }),
      }
      vi.mocked(createSupabaseServerClient).mockResolvedValueOnce(mockSupabase as any)

      const res = await POST(
        new Request('http://localhost', {
          method: 'POST',
          body: JSON.stringify({ isShared: true }),
        }),
        { params: Promise.resolve({ id: 'test-int-id' }) }
      )

      expect(res.status).toBe(200)
      const json = await res.json()
      expect(json.success).toBe(true)
      expect(json.isShared).toBe(true)
      expect(updateMock).toHaveBeenCalledWith({ is_shared: true })
    })
  })
})
