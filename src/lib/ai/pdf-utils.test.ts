import { describe, it, expect, vi, beforeEach } from 'vitest'
import { validatePDFBuffer, extractPDFText } from './pdf-utils'
import { UploadError } from '@/lib/errors'

// Create controlled mock functions
const mockGetText = vi.fn()
const mockDestroy = vi.fn()

class MockPDFParse {
  constructor(options: any) {}
  static setWorker(workerSrc: any) {
    return workerSrc
  }
  getText() {
    return mockGetText()
  }
  destroy() {
    return mockDestroy()
  }
}

vi.mock('pdf-parse', () => {
  return {
    PDFParse: MockPDFParse,
  }
})

describe('pdf-utils', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('validatePDFBuffer', () => {
    it('should pass for valid PDF buffer under 5MB', () => {
      const validPdfBuffer = Buffer.concat([
        Buffer.from([0x25, 0x50, 0x44, 0x46]), // %PDF
        Buffer.from('some content here'),
      ])
      expect(() => validatePDFBuffer(validPdfBuffer, 'test.pdf')).not.toThrow()
    })

    it('should throw UploadError if buffer exceeds 5MB', () => {
      const hugeBuffer = Buffer.alloc(5 * 1024 * 1024 + 1)
      expect(() => validatePDFBuffer(hugeBuffer, 'large.pdf')).toThrow(UploadError)
      expect(() => validatePDFBuffer(hugeBuffer, 'large.pdf')).toThrow(/exceeds the 5MB limit/)
    })

    it('should throw UploadError if buffer does not start with PDF magic bytes', () => {
      const invalidBuffer = Buffer.from('not a pdf file content')
      expect(() => validatePDFBuffer(invalidBuffer, 'text.txt')).toThrow(UploadError)
      expect(() => validatePDFBuffer(invalidBuffer, 'text.txt')).toThrow(/is not a valid PDF/)
    })
  })

  describe('extractPDFText', () => {
    it('should extract text from pdf parse result', async () => {
      mockGetText.mockResolvedValueOnce({
        text: 'Mocked PDF Content Text\nSecond Line',
      })
      const buffer = Buffer.from('%PDF-1.4\ncontent')
      const text = await extractPDFText(buffer)
      expect(text).toBe('Mocked PDF Content Text\nSecond Line')
    })

    it('should throw UploadError if pdf parse fails', async () => {
      mockGetText.mockRejectedValueOnce(new Error('Parse error'))
      const buffer = Buffer.from('%PDF-1.4\ncontent')
      await expect(extractPDFText(buffer)).rejects.toThrow(UploadError)
      await expect(extractPDFText(buffer)).rejects.toThrow(/Could not read PDF content/)
    })
  })
})
