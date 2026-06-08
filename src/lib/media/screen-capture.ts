/**
 * getDisplayMedia wrapper for screen capture proctoring.
 *
 * @module lib/media/screen-capture
 */

/** Default screen capture constraints */
export const SCREEN_CAPTURE_CONSTRAINTS: DisplayMediaStreamOptions = {
  video: {
    displaySurface: 'monitor',
  },
  audio: false,
}

/**
 * Request screen sharing from the user with standard constraints.
 *
 * @param constraints - Optional override constraints
 * @returns Screen capture MediaStream
 * @throws When user denies permission or API is unavailable
 */
export async function requestScreenCapture(
  constraints: DisplayMediaStreamOptions = SCREEN_CAPTURE_CONSTRAINTS,
): Promise<MediaStream> {
  if (!navigator.mediaDevices?.getDisplayMedia) {
    throw new Error('Screen capture is not supported in this browser')
  }
  return navigator.mediaDevices.getDisplayMedia(constraints)
}
