import { describe, it, expect, vi, beforeEach } from 'vitest'
import { POST } from './route'

vi.mock('@/lib/supabase/server', () => ({
  getServerUser: vi.fn(),
  createSupabaseServerClient: vi.fn(),
}))

import { getServerUser, createSupabaseServerClient } from '@/lib/supabase/server'

describe('Billing Upgrade API Route Handler', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    process.env.NEXT_PUBLIC_MOCK_SUPABASE = 'false'
  })

  it('should return 401 if unauthorized', async () => {
    vi.mocked(getServerUser).mockResolvedValueOnce(null)
    const res = await POST()
    expect(res.status).toBe(401)
  })

  it('should update profile tier to pro', async () => {
    vi.mocked(getServerUser).mockResolvedValueOnce({ id: 'user-id' } as any)

    const singleMock = vi.fn().mockResolvedValueOnce({
      data: { id: 'user-id', tier: 'pro' },
      error: null,
    })
    const selectMock = vi.fn().mockReturnValue({ single: singleMock })
    const eqMock = vi.fn().mockReturnValue({ select: selectMock })
    const updateMock = vi.fn().mockReturnValue({ eq: eqMock })
    
    const mockSupabase = {
      from: vi.fn().mockImplementation((table: string) => {
        if (table === 'profiles') {
          return { update: updateMock }
        }
        return {}
      }),
    }
    vi.mocked(createSupabaseServerClient).mockResolvedValueOnce(mockSupabase as any)

    const res = await POST()

    expect(res.status).toBe(200)
    const json = await res.json()
    expect(json.success).toBe(true)
    expect(json.tier).toBe('pro')
    expect(updateMock).toHaveBeenCalledWith({ tier: 'pro' })
  })
})
