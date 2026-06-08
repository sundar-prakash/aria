// Interview domain types

export type InterviewType = 'technical' | 'hr' | 'behavioral' | 'mixed' | 'system_design'
export type InterviewStatus = 'pending' | 'preflight' | 'in_progress' | 'completed' | 'abandoned'
export type QuestionType = 'technical' | 'behavioral' | 'situational' | 'cultural' | 'system_design'
export type HireRecommendation = 'strong_yes' | 'yes' | 'maybe' | 'no' | 'strong_no'

export interface InterviewConfig {
  target_role: string
  interview_type: InterviewType
  difficulty: string
  total_questions: number
  resume_id?: string
}

export interface InterviewQuestion {
  id: string
  interview_id: string
  user_id: string
  question_number: number
  question_text: string
  question_type: QuestionType | null
  answer_text: string | null
  answer_audio_path: string | null
  score: number | null
  score_breakdown: {
    accuracy: number
    clarity: number
    relevance: number
    depth: number
    confidence: number
  } | null
  ai_feedback: string | null
  time_taken_seconds: number | null
  created_at: string
}

export interface Interview {
  id: string
  user_id: string
  resume_id: string | null
  target_role: string
  interview_type: InterviewType
  difficulty: string
  total_questions: number
  status: InterviewStatus
  completed_questions: number
  current_question: number
  recording_path: string | null
  recording_url: string | null
  gemini_tokens_used: number
  started_at: string | null
  completed_at: string | null
  duration_seconds: number | null
  is_shared?: boolean
  share_token?: string
  created_at: string
}

export interface InterviewWithQA extends Interview {
  questions: InterviewQuestion[]
}

export interface AnswerContext {
  target_role: string
  difficulty: string
  interview_type: InterviewType
}

export interface InterviewFeedback {
  id: string
  interview_id: string
  user_id: string
  overall_score: number | null
  technical_score: number | null
  communication_score: number | null
  confidence_score: number | null
  problem_solving_score: number | null
  strengths: string[] | null
  weaknesses: string[] | null
  areas_to_focus: Array<{ area: string; why: string; resources: string[] }> | null
  recommendations: string[] | null
  summary: string | null
  hire_recommendation: HireRecommendation | null
  created_at: string
}

export type AntiCheatEventType =
  | 'tab_switch'
  | 'fullscreen_exit'
  | 'copy_paste'
  | 'screenshot'
  | 'dual_display'
  | 'face_not_detected'
  | 'multiple_faces'

export interface AntiCheatEvent {
  id: string
  interview_id: string
  user_id: string
  event_type: AntiCheatEventType
  severity: 'warning' | 'critical'
  question_number: number | null
  created_at: string
}
