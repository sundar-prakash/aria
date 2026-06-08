/** Gemini AI response types — shared across API routes and components */

/** Generic Gemini API response wrapper */
export interface GeminiResponse<T> {
  data: T
  tokensUsed: number
  model: string
}

/** Parsed answer scoring result from Gemini */
export interface AnswerScoreResult {
  score: number
  breakdown: {
    accuracy: number
    clarity: number
    relevance: number
    depth: number
    confidence: number
  }
  what_was_good: string
  what_was_missing: string
  ideal_answer_hint: string
  one_line_feedback: string
}

/** Full post-interview feedback report from Gemini */
export interface FeedbackReportResult {
  overall_score: number
  technical_score: number
  communication_score: number
  confidence_score: number
  problem_solving_score: number
  hire_recommendation: 'strong_yes' | 'yes' | 'maybe' | 'no' | 'strong_no'
  strengths: string[]
  weaknesses: string[]
  areas_to_focus: Array<{ area: string; why: string; resources: string[] }>
  recommendations: string[]
  summary: string
}

/** Generated interview question from Gemini */
export interface GeneratedQuestion {
  id: string
  text: string
  type: 'technical' | 'behavioral' | 'situational' | 'cultural' | 'system_design'
  difficulty: 'easy' | 'medium' | 'hard'
  what_we_assess: string
}

/** ATS scoring response from Gemini */
export interface GeminiATSResponse {
  overall_score: number
  breakdown: {
    contact: number
    summary: number
    keywords: number
    experience: number
    education: number
    skills: number
    formatting: number
  }
  matched_keywords: string[]
  missing_keywords: string[]
  suggestions: Array<{
    type: 'add' | 'remove' | 'improve' | 'rewrite'
    section: string
    message: string
  }>
  verdict: 'poor' | 'needs_work' | 'good' | 'excellent'
  verdict_message: string
}

/** TTS response metadata */
export interface TTSResponse {
  audioUrl: string
  durationMs: number
  model: string
}
