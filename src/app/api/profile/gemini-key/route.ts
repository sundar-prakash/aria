import { z } from 'zod'
import { createSupabaseServerClient, getServerUser } from '@/lib/supabase/server'
import { encrypt } from '@/lib/encryption'
import { errorResponse, AuthError, ValidationError } from '@/lib/errors'
import { logger } from '@/lib/logger'

const BodySchema = z.object({
  api_key: z.string().min(20).regex(/^(AIza|AQ)/),
})

/**
 * POST /api/profile/gemini-key
 * Encrypts and stores the user's Gemini API key.
 * Auth required — key AES-256-GCM encrypted before DB write.
 */
export async function POST(request: Request): Promise<Response> {
  try {
    const user = await getServerUser()
    if (!user) throw new AuthError('Unauthorized')

    const body = await request.json()
    const parsed = BodySchema.safeParse(body)
    if (!parsed.success) {
      throw new ValidationError('Invalid API key format')
    }

    const encryptedKey = await encrypt(parsed.data.api_key)

    const supabase = await createSupabaseServerClient()
    const { error } = await supabase
      .from('profiles')
      .update({ gemini_api_key: encryptedKey, is_onboarded: true, onboarding_step: 3 })
      .eq('id', user.id)

    if (error) {
      logger.error('Failed to store Gemini key', { userId: user.id })
      throw new Error('Database error')
    }

    logger.info('Gemini API key saved', { userId: user.id })
    return Response.json({ success: true })
  } catch (error) {
    return errorResponse(error)
  }
}
