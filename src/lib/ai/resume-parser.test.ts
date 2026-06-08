import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { callGemini, parseResumeWithGemini } from './resume-parser'

describe('Resume Parser', () => {
  const originalFetch = global.fetch

  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn())
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    global.fetch = originalFetch
  })

  describe('callGemini', () => {
    it('should extract text response and clean up markdown fences', async () => {
      const mockApiResponse = {
        candidates: [
          {
            content: {
              parts: [
                {
                  text: '```json\n{\n  "name": "Alice"\n}\n```',
                },
              ],
            },
          },
        ],
      }

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => mockApiResponse,
      } as Response)

      const result = await callGemini('fake-key', 'gemini-1.5-flash', 'test-prompt', 100)
      expect(result).toBe('{\n  "name": "Alice"\n}')
    })

    it('should throw an error if API response is not ok', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        status: 400,
        text: async () => 'API key invalid',
      } as Response)

      await expect(
        callGemini('fake-key', 'gemini-1.5-flash', 'test-prompt', 100),
      ).rejects.toThrow('Gemini API error: 400 API key invalid')
    })
  })

  describe('parseResumeWithGemini', () => {
    it('should return parsed resume JSON object', async () => {
      const mockResumeContent = {
        contact: { name: 'Alice Smith', email: 'alice@example.com' },
        summary: 'Experienced Developer',
        education: [],
        experience: [],
        skills: { technical: [], soft: [] },
        projects: [],
        certifications: [],
        achievements: [],
      }

      const mockApiResponse = {
        candidates: [
          {
            content: {
              parts: [
                {
                  text: JSON.stringify(mockResumeContent),
                },
              ],
            },
          },
        ],
      }

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => mockApiResponse,
      } as Response)

      const result = await parseResumeWithGemini('fake-key', 'Raw resume text')
      expect(result).toEqual(mockResumeContent)
    })

    it('should throw an error if Gemini response is not valid JSON', async () => {
      const mockApiResponse = {
        candidates: [
          {
            content: {
              parts: [
                {
                  text: 'Not a valid JSON content',
                },
              ],
            },
          },
        ],
      }

      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => mockApiResponse,
      } as Response)

      await expect(
        parseResumeWithGemini('fake-key', 'Raw resume text'),
      ).rejects.toThrow('Resume parsing returned invalid JSON')
    })
  })
})
