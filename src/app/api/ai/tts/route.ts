import 'server-only'

import { createSupabaseServerClient, getServerUser } from '@/lib/supabase/server'
import { decrypt } from '@/lib/encryption'
import { GEMINI_MODELS } from '@/constants/models'
import { errorResponse, AuthError } from '@/lib/errors'
import { logger } from '@/lib/logger'

/**
 * POST /api/ai/tts
 * Generates audio output for a given text prompt.
 * Falls back to client-side speech synthesis if mock supabase is on or call fails.
 */
export async function POST(request: Request): Promise<Response> {
  try {
    const user = await getServerUser()
    if (!user) throw new AuthError('Unauthorized')

    const { text } = await request.json()
    if (!text) {
      return Response.json({ error: 'Text prompt is required' }, { status: 400 })
    }

    if (process.env.NEXT_PUBLIC_MOCK_SUPABASE === 'true') {
      return Response.json({ fallback: true, message: 'Mock mode active. Fallback to SpeechSynthesis.' })
    }

    const supabase = await createSupabaseServerClient()
    const { data: profile } = await supabase
      .from('profiles')
      .select('gemini_api_key')
      .eq('id', user.id)
      .single()

    if (!profile?.gemini_api_key) {
      return Response.json({ fallback: true, message: 'No API key configured. Fallback to SpeechSynthesis.' })
    }

    const apiKey = await decrypt(profile.gemini_api_key)
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODELS.FLASH_TTS}:generateContent?key=${apiKey}`

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text }] }],
          generationConfig: {
            responseMimeType: 'audio/wav',
          },
        }),
      })

      if (!res.ok) {
        logger.warn('Gemini TTS API returned non-OK, falling back to SpeechSynthesis', { status: res.status })
        return Response.json({ fallback: true })
      }

      const data = await res.json()
      // Extract inline audio data if present
      const base64Audio = data?.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data
      if (base64Audio) {
        const buffer = Buffer.from(base64Audio, 'base64')
        return new Response(buffer, {
          headers: {
            'Content-Type': 'audio/wav',
          },
        })
      }

      logger.warn('Gemini TTS did not return inline audio data, falling back')
      return Response.json({ fallback: true })
    } catch (apiErr) {
      logger.error('Failed calling Gemini TTS endpoint', { error: String(apiErr) })
      return Response.json({ fallback: true })
    }
  } catch (error) {
    return errorResponse(error)
  }
}
