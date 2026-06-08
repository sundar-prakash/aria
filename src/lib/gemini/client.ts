import 'server-only'

/**
 * Creates a Gemini API base URL for the given model and API key.
 * Centralizes URL construction to ensure consistent configuration.
 *
 * @param model - Gemini model name (e.g. gemini-1.5-flash)
 * @param apiKey - Decrypted Gemini API key
 * @returns Full API URL for generateContent endpoint
 */
export function getGeminiUrl(model: string, apiKey: string): string {
  return `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`
}

/**
 * Extracts clean text from a Gemini response, stripping markdown fences.
 *
 * @param raw - Raw response text from Gemini
 * @returns Cleaned text without markdown code fences
 */
export function cleanGeminiResponse(raw: string): string {
  return raw
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim()
}
