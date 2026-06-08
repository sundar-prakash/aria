/** Interview configuration constants — single source of truth */

/** Maximum number of questions per interview session */
export const MAX_QUESTIONS = 15

/** Default number of questions */
export const DEFAULT_QUESTIONS = 5

/** Maximum answer duration in seconds (3 minutes) */
export const MAX_ANSWER_DURATION_SECONDS = 180

/** Silence warning threshold in seconds */
export const SILENCE_WARNING_SECONDS = 10

/** Auto-submit after this many seconds of continuous silence */
export const SILENCE_AUTO_SUBMIT_SECONDS = 30

/** Recording chunk interval in milliseconds (10 seconds) */
export const RECORDING_CHUNK_INTERVAL_MS = 10_000

/** Interview difficulty options */
export const DIFFICULTY_OPTIONS = ['easy', 'medium', 'hard'] as const

/** Interview type options */
export const INTERVIEW_TYPE_OPTIONS = [
  'technical',
  'hr',
  'behavioral',
  'mixed',
  'system_design',
] as const

/** Default interview configuration */
export const DEFAULT_INTERVIEW_CONFIG = {
  total_questions: DEFAULT_QUESTIONS,
  difficulty: 'medium' as const,
  interview_type: 'mixed' as const,
} as const

/** Anti-cheat event type constants */
export const ANTI_CHEAT_EVENTS = {
  TAB_SWITCH: 'tab_switch',
  FULLSCREEN_EXIT: 'fullscreen_exit',
  COPY_PASTE: 'copy_paste',
  SCREENSHOT: 'screenshot',
  DUAL_DISPLAY: 'dual_display',
  FACE_NOT_DETECTED: 'face_not_detected',
  MULTIPLE_FACES: 'multiple_faces',
} as const

/** Maximum anti-cheat offenses before auto-pause */
export const MAX_CHEAT_OFFENSES_BEFORE_PAUSE = 3
