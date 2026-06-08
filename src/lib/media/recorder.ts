/**
 * MediaRecorder wrapper utilities for interview recording.
 * Extracted from useMediaRecorder hook for reusability.
 *
 * @module lib/media/recorder
 */

/** Supported MIME types in order of preference */
export const SUPPORTED_MIME_TYPES = [
  'video/webm;codecs=vp8,opus',
  'video/webm;codecs=vp9,opus',
  'video/webm',
] as const

/**
 * Returns the best supported recording MIME type for the current browser.
 *
 * @returns Supported MIME type string or null if none supported
 */
export function getBestMimeType(): string | null {
  if (typeof MediaRecorder === 'undefined') return null
  for (const mime of SUPPORTED_MIME_TYPES) {
    if (MediaRecorder.isTypeSupported(mime)) return mime
  }
  return null
}

/**
 * Creates a combined MediaStream from screen and audio sources.
 *
 * @param screenStream - Screen capture stream
 * @param audioStream - Microphone audio stream
 * @returns Combined MediaStream
 */
export function combineStreams(
  screenStream: MediaStream,
  audioStream: MediaStream,
): MediaStream {
  return new MediaStream([
    ...screenStream.getVideoTracks(),
    ...audioStream.getAudioTracks(),
  ])
}

/**
 * Safely stops all tracks in a MediaStream.
 *
 * @param stream - MediaStream to stop
 */
export function stopAllTracks(stream: MediaStream | null): void {
  if (!stream) return
  stream.getTracks().forEach((track) => track.stop())
}
