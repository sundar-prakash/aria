import { describe, it, expect, vi, beforeEach } from 'vitest'
import { GET, POST } from './route'

vi.mock('@/lib/supabase/server', () => ({
  getServerUser: vi.fn(),
  createSupabaseServerClient: vi.fn(),
}))

import { getServerUser, createSupabaseServerClient } from '@/lib/supabase/server'

describe('Team Recruiter Shares API Route Handlers', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    process.env.NEXT_PUBLIC_MOCK_SUPABASE = 'false'
  })

  describe('GET /api/team/shares', () => {
    it('should return 401 if unauthorized', async () => {
      vi.mocked(getServerUser).mockResolvedValueOnce(null)
      const res = await GET()
      expect(res.status).toBe(401)
    })

    it('should return tracked candidate shares', async () => {
      vi.mocked(getServerUser).mockResolvedValueOnce({ id: 'recruiter-id' } as any)

      const orderMock = vi.fn().mockResolvedValueOnce({
        data: [{ id: 'share-1', candidate_name: 'Alice' }],
        error: null,
      })
      const eqMock = vi.fn().mockReturnValue({ order: orderMock })
      const selectMock = vi.fn().mockReturnValue({ eq: eqMock })
      const mockSupabase = {
        from: vi.fn().mockReturnValue({ select: selectMock }),
      }
      vi.mocked(createSupabaseServerClient).mockResolvedValueOnce(mockSupabase as any)

      const res = await GET()
      expect(res.status).toBe(200)
      const json = await res.json()
      expect(json.shares).toEqual([{ id: 'share-1', candidate_name: 'Alice' }])
    })
  })

  describe('POST /api/team/shares', () => {
    it('should throw validation error if targeted interview is not public', async () => {
      vi.mocked(getServerUser).mockResolvedValueOnce({ id: 'recruiter-id' } as any)

      const singleInterviewMock = vi.fn().mockResolvedValueOnce({
        data: { id: 'int-id', is_shared: false },
        error: null,
      })

      const mockSupabase = {
        from: vi.fn().mockImplementation((table: string) => {
          if (table === 'interviews') {
            return {
              select: vi.fn().mockReturnValue({
                eq: vi.fn().mockReturnValue({
                  single: singleInterviewMock,
                }),
              }),
            }
          }
          return {}
        }),
      }
      vi.mocked(createSupabaseServerClient).mockResolvedValueOnce(mockSupabase as any)

      const request = new Request('http://localhost', {
        method: 'POST',
        body: JSON.stringify({ interviewId: 'int-id', candidateName: 'Bob' }),
      })

      const res = await POST(request)
      expect(res.status).toBe(400)
      const json = await res.json()
      expect(json.error).toContain('not been set to public sharing')
    })
  })
})
