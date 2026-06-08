import { RESUME_PARSER_PROMPT } from '@/constants/prompts'
import { logger } from '@/lib/logger'
import { GEMINI_MODELS, TOKEN_BUDGETS, MODEL_FALLBACKS } from '@/constants/models'
import type { GeminiModel } from '@/constants/models'
import type { ParsedResume } from '@/types/resume'

/** HTTP status codes that are safe to retry (transient errors) */
const RETRYABLE_STATUS_CODES = new Set([429, 503])

/** Maximum number of retry attempts per model before trying fallback */
const MAX_RETRIES = 3

/** Base delay in ms for exponential backoff (doubles each retry) */
const BASE_DELAY_MS = 1000

/**
 * Sleep for a given number of milliseconds.
 */
function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/**
 * Attempt a single Gemini API call with retries for a specific model.
 * Returns the response text on success, or throws on non-retryable / exhausted errors.
 */
async function callGeminiWithRetries(
  url: string,
  body: string,
  model: string,
): Promise<string> {
  let lastError: Error | null = null

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
    })

    if (res.ok) {
      const data = await res.json()
      const text: string = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? ''

      // Strip markdown code fences if present (handles ```json, ``` with whitespace, etc.)
      return text.replace(/^\s*```(?:json)?\s*\n?/, '').replace(/\n?\s*```\s*$/, '').trim()
    }

    const errorBody = await res.text()

    if (RETRYABLE_STATUS_CODES.has(res.status) && attempt < MAX_RETRIES) {
      const delayMs = BASE_DELAY_MS * 2 ** attempt + Math.random() * 500
      logger.warn('Gemini API transient error, retrying', {
        status: res.status,
        attempt: attempt + 1,
        maxRetries: MAX_RETRIES,
        delayMs: Math.round(delayMs),
        model,
      })
      await sleep(delayMs)
      lastError = new Error(`Gemini API error: ${res.status} ${errorBody.slice(0, 200)}`)
      continue
    }

    // Non-retryable error or retries exhausted on this model
    throw new Error(`Gemini API error: ${res.status} ${errorBody.slice(0, 200)}`)
  }

  throw lastError ?? new Error('Gemini API call failed after retries')
}

/**
 * Call the Google Gemini API to generate content.
 * Retries automatically on transient errors (429 / 503) with exponential backoff + jitter.
 * If the primary model exhausts retries, automatically falls back to an alternative model.
 *
 * @param apiKey - Gemini API Key
 * @param model - Model name (e.g. gemini-2.5-flash)
 * @param prompt - Text prompt
 * @param maxTokens - Max tokens budget
 */
export async function callGemini(
  apiKey: string,
  model: string,
  prompt: string,
  maxTokens: number,
  options?: { jsonMode?: boolean },
): Promise<string> {
  const generationConfig: Record<string, unknown> = {
    maxOutputTokens: maxTokens,
    temperature: 0.1,
  }
  if (options?.jsonMode) {
    generationConfig.responseMimeType = 'application/json'
  }

  const buildUrl = (m: string) =>
    `https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${apiKey}`

  const body = JSON.stringify({
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig,
  })

  // Try the primary model first
  try {
    return await callGeminiWithRetries(buildUrl(model), body, model)
  } catch (primaryError) {
    // Check if a fallback model is available
    const fallbackModel = MODEL_FALLBACKS[model as GeminiModel]
    if (!fallbackModel) {
      throw primaryError
    }

    logger.warn('Primary model exhausted, trying fallback model', {
      primaryModel: model,
      fallbackModel,
      primaryError: String(primaryError),
    })

    return await callGeminiWithRetries(buildUrl(fallbackModel), body, fallbackModel)
  }
}

/**
 * Parses raw text from a resume into a structured ParsedResume object.
 *
 * @param apiKey - User's decrypted Gemini API key
 * @param rawText - Raw text extracted from PDF
 */
export async function parseResumeWithGemini(apiKey: string, rawText: string): Promise<ParsedResume> {
  const prompt = RESUME_PARSER_PROMPT(rawText)
  const responseText = await callGemini(
    apiKey,
    GEMINI_MODELS.FLASH,
    prompt,
    TOKEN_BUDGETS.RESUME_PARSE.output,
    { jsonMode: true },
  )

  try {
    return JSON.parse(responseText) as ParsedResume
  } catch (_err) {
    logger.error('Gemini returned unparseable JSON', {
      responsePreview: responseText.slice(0, 500),
    })
    throw new Error('Resume parsing returned invalid JSON')
  }
}
