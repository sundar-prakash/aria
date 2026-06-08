import { describe, it, expect } from 'vitest'
import { analyzeResume } from './resume-analyzer'
import type { ParsedResume } from '@/types/resume'

describe('resume-analyzer client-side engine', () => {
  const mockRawText = 'John Doe. Phone: 123-456-7890. Email: john@example.com. linkedin.com/in/johndoe. I managed a team of 5 and grew revenue by 20% over 2 years. Python, React, AWS, Odoo, agile. Has BS in CS from University.'

  const mockParsed: ParsedResume = {
    contact: {
      name: 'John Doe',
      email: 'john@example.com',
      phone: '123-456-7890',
      location: 'City',
      linkedin: 'linkedin.com/in/johndoe',
      github: '',
    },
    summary: 'Experienced developer.',
    education: [
      {
        institution: 'University',
        degree: 'BS in CS',
        field: 'Computer Science',
        year: '2022',
      },
    ],
    experience: [
      {
        company: 'Company',
        role: 'Developer',
        duration: '2022 - Present',
        description: 'Grew revenue by 20% and managed 5 people.',
      },
    ],
    skills: {
      technical: ['Python', 'React', 'AWS'],
      soft: ['leadership', 'teamwork'],
      tools: [],
      languages: [],
    },
    projects: [],
    certifications: [],
    achievements: [],
  }

  it('calculates document synopsis details correctly', () => {
    const analysis = analyzeResume(mockRawText, mockParsed, 10240, 85)

    expect(analysis.synopsis.atsCompliance.status).toBe('pass')
    expect(analysis.synopsis.fileType.value).toBe('PDF document')
    expect(analysis.synopsis.fileSize.value).toBe('10 KB')
    expect(analysis.synopsis.wordCount.status).toBe('warn') // very short
  })

  it('identifies contact info and sections correctly', () => {
    const analysis = analyzeResume(mockRawText, mockParsed, 10240, 85)

    expect(analysis.dataIdentification.phoneNumber.status).toBe('pass')
    expect(analysis.dataIdentification.emailAddress.value).toBe('john@example.com')
    expect(analysis.dataIdentification.linkedInUrl.value).toContain('linkedin.com/in/johndoe')
    expect(analysis.dataIdentification.education.status).toBe('pass')
    expect(analysis.dataIdentification.workHistory.status).toBe('pass')
  })

  it('performs lexical analysis correctly', () => {
    const analysis = analyzeResume(mockRawText, mockParsed, 10240, 85)

    expect(analysis.lexicalAnalysis.personalPronouns.status).toBe('warn') // "I" is present
    expect(analysis.lexicalAnalysis.personalPronouns.found).toContain('i')
    expect(analysis.lexicalAnalysis.numericizedData.count).toBeGreaterThan(0)
    expect(analysis.lexicalAnalysis.commonWords.words.length).toBeGreaterThan(0)
  })

  it('performs semantic analysis correctly', () => {
    const analysis = analyzeResume(mockRawText, mockParsed, 10240, 85)

    expect(analysis.semanticAnalysis.measurableAchievements.achievements.length).toBeGreaterThan(0)
    expect(analysis.semanticAnalysis.hardSkills.skills).toContain('Python')
    expect(analysis.semanticAnalysis.hardSkills.skills).toContain('React')
    expect(analysis.semanticAnalysis.hardSkills.skills).toContain('AWS')
  })
})
