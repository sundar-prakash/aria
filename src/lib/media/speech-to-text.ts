/**
 * Web Speech API wrapper for speech-to-text functionality.
 * Extracted from useVoiceRecorder for reusability.
 *
 * @module lib/media/speech-to-text
 */

/**
 * Checks if the Web Speech API (SpeechRecognition) is available.
 *
 * @returns Whether SpeechRecognition is supported
 */
export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false
  return !!(
    (window as unknown as { SpeechRecognition?: unknown }).SpeechRecognition ||
    (window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition
  )
}

/**
 * Default speech recognition configuration.
 */
export const SPEECH_CONFIG = {
  /** Enable continuous recognition */
  continuous: true,
  /** Enable interim results for real-time feedback */
  interimResults: true,
  /** Default language */
  lang: 'en-US',
} as const
