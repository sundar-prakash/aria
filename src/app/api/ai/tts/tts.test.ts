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

import { getServerUser, createSupabaseServerClient } from '@/lib/supabase/server'
import { decrypt } from '@/lib/encryption'

describe('POST /api/ai/tts Route Handler', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    process.env.NEXT_PUBLIC_MOCK_SUPABASE = 'false'
  })

  it('should return fallback: true if in mock mode', async () => {
    process.env.NEXT_PUBLIC_MOCK_SUPABASE = 'true'
    vi.mocked(getServerUser).mockResolvedValueOnce({ id: 'test-user-id' } as any)

    const request = new Request('http://localhost', {
      method: 'POST',
      body: JSON.stringify({ text: 'Hello world' }),
    })

    const res = await POST(request)
    expect(res.status).toBe(200)
    const json = await res.json()
    expect(json.fallback).toBe(true)
  })

  it('should return fallback: true if profile has no Gemini key', async () => {
    vi.mocked(getServerUser).mockResolvedValueOnce({ id: 'test-user-id' } as any)

    const profileSingleMock = vi.fn().mockResolvedValue({
      data: { id: 'test-user-id', gemini_api_key: null },
      error: null,
    })

    const mockSupabase = {
      from: vi.fn().mockImplementation((table: string) => {
        if (table === 'profiles') {
          return { select: vi.fn().mockReturnValue({ eq: vi.fn().mockReturnValue({ single: profileSingleMock }) }) }
        }
        return {}
      }),
    }

    vi.mocked(createSupabaseServerClient).mockResolvedValueOnce(mockSupabase as any)

    const request = new Request('http://localhost', {
      method: 'POST',
      body: JSON.stringify({ text: 'Hello world' }),
    })

    const res = await POST(request)
    expect(res.status).toBe(200)
    const json = await res.json()
    expect(json.fallback).toBe(true)
  })
})
