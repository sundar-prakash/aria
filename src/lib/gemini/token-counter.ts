import 'server-only'

/**
 * Token estimation utility for Gemini API budget management.
 *
 * @module lib/gemini/token-counter
 */

/** Rough chars-per-token ratio for Gemini models */
const CHARS_PER_TOKEN = 4

/**
 * Estimates token count from text length.
 * This is a rough heuristic — actual token counts depend on the model's tokenizer.
 *
 * @param text - Input text
 * @returns Estimated token count
 */
export function estimateTokenCount(text: string): number {
  return Math.ceil(text.length / CHARS_PER_TOKEN)
}

/**
 * Checks whether a prompt would exceed the given token budget.
 *
 * @param promptText - The full prompt text
 * @param maxTokens - Maximum allowed tokens
 * @returns Whether the prompt fits within budget
 */
export function isWithinTokenBudget(promptText: string, maxTokens: number): boolean {
  return estimateTokenCount(promptText) <= maxTokens
}

/**
 * Truncates text to fit within a token budget, preserving sentence boundaries.
 *
 * @param text - Text to truncate
 * @param maxTokens - Maximum token budget
 * @returns Truncated text
 */
export function truncateToTokenBudget(text: string, maxTokens: number): string {
  const maxChars = maxTokens * CHARS_PER_TOKEN
  if (text.length <= maxChars) return text

  const truncated = text.slice(0, maxChars)
  const lastSentenceEnd = Math.max(
    truncated.lastIndexOf('.'),
    truncated.lastIndexOf('!'),
    truncated.lastIndexOf('?'),
  )

  return lastSentenceEnd > 0 ? truncated.slice(0, lastSentenceEnd + 1) : truncated
}
