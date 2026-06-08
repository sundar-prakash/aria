import { resetMockDb } from '@/lib/supabase/mock'

/**
 * POST /api/test/reset
 * Resets the mock database to its default clean state.
 * Only active in mock/testing environments.
 */
export async function POST(): Promise<Response> {
  if (process.env.NEXT_PUBLIC_MOCK_SUPABASE === 'true') {
    resetMockDb()
    return Response.json({ success: true })
  }
  return Response.json({ error: 'Not allowed' }, { status: 403 })
}
