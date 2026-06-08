import 'server-only'

import { UploadError } from '@/lib/errors'
import { logger } from '@/lib/logger'

/** PDF magic bytes: %PDF */
const PDF_MAGIC = Buffer.from([0x25, 0x50, 0x44, 0x46])

const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5MB

/**
 * Validates a resume file buffer:
 * 1. Must be ≤ 5MB
 * 2. Must have PDF magic bytes
 *
 * @param buffer - File buffer to validate
 * @param fileName - Original file name (for logging)
 * @throws {UploadError} If validation fails
 */
export function validatePDFBuffer(buffer: Buffer, fileName: string): void {
  if (buffer.length > MAX_FILE_SIZE) {
    throw new UploadError(`File "${fileName}" exceeds the 5MB limit`)
  }

  const magic = buffer.slice(0, 4)
  if (!magic.equals(PDF_MAGIC)) {
    logger.warn('Non-PDF file upload attempted', { fileName, magic: magic.toString('hex') })
    throw new UploadError(`File "${fileName}" is not a valid PDF`)
  }
}

import { pathToFileURL } from 'url'

/**
 * Extracts text content from a PDF file buffer.
 * Relies on the `pdf-parse` library and correctly configures the worker path.
 *
 * @param buffer - The raw binary buffer of the PDF file.
 * @returns A promise that resolves to the extracted text content.
 * @throws {UploadError} If the PDF cannot be read or is password-protected.
 */
export async function extractPDFText(buffer: Buffer): Promise<string> {
  try {
    const { PDFParse } = await import('pdf-parse')
    const { getPath } = await import('pdf-parse/worker')

    const workerPath = getPath()
    PDFParse.setWorker(pathToFileURL(workerPath).href)

    const parser = new PDFParse({ data: new Uint8Array(buffer) })
    try {
      const result = await parser.getText()
      return result.text.trim()
    } finally {
      await parser.destroy()
    }
  } catch (_err) {
    logger.error('PDF text extraction failed', { error: _err instanceof Error ? _err.message : String(_err) })
    throw new UploadError('Could not read PDF content. Please ensure the file is not password-protected.', { cause: _err })
  }
}
