/**
 * Gemini model name constants.
 * Always import from here — never hardcode model strings.
 *
 * NOTE: Gemini 1.x and 2.0 models were retired. Use stable 2.5+ identifiers.
 * Verify available models: GET https://generativelanguage.googleapis.com/v1beta/models?key=KEY
 */
export const GEMINI_MODELS = {
  /** Fast, cheap: simple classification, suggestions, short tasks */
  FLASH: 'gemini-2.5-flash',
  /** Balanced: resume parsing, ATS, STT transcription assist */
  FLASH_LITE: 'gemini-2.5-flash-lite',
  /** Powerful: question generation, answer scoring, feedback reports */
  PRO: 'gemini-2.5-pro',
  /** Audio native: TTS output */
  FLASH_TTS: 'gemini-2.5-flash-preview-tts',
} as const

export type GeminiModel = (typeof GEMINI_MODELS)[keyof typeof GEMINI_MODELS]

/**
 * Fallback model order: if the primary model is unavailable,
 * callGemini will try the next model in this list.
 */
export const MODEL_FALLBACKS: Partial<Record<GeminiModel, GeminiModel>> = {
  [GEMINI_MODELS.FLASH]: GEMINI_MODELS.FLASH_LITE,
  [GEMINI_MODELS.PRO]: GEMINI_MODELS.FLASH,
  [GEMINI_MODELS.FLASH_LITE]: GEMINI_MODELS.FLASH,
}

/** Token budget constants — control costs per use case */
export const TOKEN_BUDGETS = {
  RESUME_PARSE: { input: 8000, output: 4096 },
  ATS_CHECK: { input: 6000, output: 800 },
  QUESTION_GEN: { input: 3000, output: 1500 },
  ANSWER_SCORE: { input: 2000, output: 500 },
  FULL_FEEDBACK: { input: 12000, output: 3000 },
} as const
