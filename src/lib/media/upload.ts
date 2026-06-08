/**
 * Supabase storage upload utility with retry logic.
 *
 * @module lib/media/upload
 */

import { clientLogger } from '@/lib/client-logger'

/** Default upload retry configuration */
const DEFAULT_RETRIES = 3
const RETRY_DELAY_MS = 1000

/**
 * Upload a file chunk to the API with retry logic.
 *
 * @param url - Upload endpoint URL
 * @param formData - FormData containing the file
 * @param maxRetries - Maximum retry attempts
 * @returns Whether the upload succeeded
 */
export async function uploadWithRetry(
  url: string,
  formData: FormData,
  maxRetries: number = DEFAULT_RETRIES,
): Promise<boolean> {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const res = await fetch(url, { method: 'POST', body: formData })
      if (res.ok) return true

      clientLogger.warn(`Upload attempt ${attempt}/${maxRetries} failed with status ${res.status}`)
    } catch (err) {
      clientLogger.warn(`Upload attempt ${attempt}/${maxRetries} threw error`, err)
    }

    if (attempt < maxRetries) {
      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS * attempt))
    }
  }

  clientLogger.error('Upload failed after all retries', { url, maxRetries })
  return false
}
