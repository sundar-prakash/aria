import { describe, it, expect } from 'vitest'
import { calculateATSScore } from './ats-calculator'
import type { ParsedResume } from '@/types/resume'
import type { UserProfile } from '@/types/user'

const mockProfile: UserProfile = {
  id: 'test-user',
  full_name: 'Jane Doe',
  age: null,
  gender: null,
  phone: null,
  linkedin_url: null,
  github_url: null,
  target_role: 'Software Engineer',
  career_status: 'working',
  experience_level: 'junior',
  college_name: null,
  college_year: null,
  graduation_year: null,
  current_company: null,
  years_experience: 2,
  skills: ['React', 'TypeScript', 'Node.js', 'PostgreSQL'],
  preferred_language: 'en-US',
  gemini_api_key: null,
  onboarding_step: 3,
  is_onboarded: true,
  created_at: '',
  updated_at: '',
}

const mockMinimalResume: ParsedResume = {
  contact: {
    name: 'Jane Doe',
    email: '',
    phone: '',
    location: '',
    linkedin: '',
    github: '',
  },
  summary: '',
  education: [],
  experience: [],
  skills: {
    technical: [],
    soft: [],
    tools: [],
    languages: [],
  },
  projects: [],
  certifications: [],
  achievements: [],
}

describe('ATS Calculator', () => {
  it('should score contact info correctly', () => {
    // Only name present: 2 points
    const resultMin = calculateATSScore(mockMinimalResume, mockProfile)
    expect(resultMin.breakdown.contact).toBe(2)
    expect(resultMin.suggestions.some((s) => s.section === 'contact')).toBe(true)

    // All contact info present: 10 points
    const fullResume: ParsedResume = {
      ...mockMinimalResume,
      contact: {
        name: 'Jane Doe',
        email: 'jane@example.com',
        phone: '1234567890',
        location: 'San Francisco, CA',
        linkedin: 'linkedin.com/in/janedoe',
        github: 'github.com/janedoe',
      },
    }
    const resultFull = calculateATSScore(fullResume, mockProfile)
    expect(resultFull.breakdown.contact).toBe(10)
    // No high/medium priority contact recommendations left
    const contactSugs = resultFull.suggestions.filter((s) => s.section === 'contact' && s.priority !== 'low')
    expect(contactSugs.length).toBe(0)
  })

  it('should score summary details correctly', () => {
    // Short summary, no role matching: 3 points
    const resumeWithShortSummary: ParsedResume = {
      ...mockMinimalResume,
      summary: 'Experienced developer looking for new opportunities.',
    }
    const resultShort = calculateATSScore(resumeWithShortSummary, mockProfile)
    expect(resultShort.breakdown.summary).toBe(3)

    // Long summary with role keyword matching: 10 points
    const resumeWithGoodSummary: ParsedResume = {
      ...mockMinimalResume,
      summary: 'Experienced Software Engineer with over 3 years of software engineering expertise. Passionate about building robust systems and working with modern frontend technologies.',
    }
    const resultGood = calculateATSScore(resumeWithGoodSummary, mockProfile)
    expect(resultGood.breakdown.summary).toBe(10)
  })

  it('should evaluate keyword matches correctly', () => {
    // 0 out of 4 profile skills matched: 0 points
    const resultZero = calculateATSScore(mockMinimalResume, mockProfile)
    expect(resultZero.breakdown.keywords).toBe(0)
    expect(resultZero.missing_keywords).toEqual(['React', 'TypeScript', 'Node.js', 'PostgreSQL'])

    // 2 out of 4 matched: ~13 points (Math.round((2/4)*25) = 13)
    const partialResume: ParsedResume = {
      ...mockMinimalResume,
      skills: {
        technical: ['React', 'Node.js'],
        soft: [],
        tools: [],
        languages: [],
      },
    }
    const resultPartial = calculateATSScore(partialResume, mockProfile)
    expect(resultPartial.breakdown.keywords).toBe(13)
    expect(resultPartial.matched_keywords).toEqual(['React', 'Node.js'])
    expect(resultPartial.missing_keywords).toEqual(['TypeScript', 'PostgreSQL'])
  })

  it('should evaluate experience content (verbs + metrics)', () => {
    // Empty experience for junior/mid: 0 points
    const resultEmpty = calculateATSScore(mockMinimalResume, mockProfile)
    expect(resultEmpty.breakdown.experience).toBe(0)

    // Experience with action verbs and impact metrics: 20 points
    const experienceResume: ParsedResume = {
      ...mockMinimalResume,
      experience: [
        {
          company: 'Acme Corp',
          role: 'Developer',
          duration: '2 years',
          description: 'Optimized performance of central APIs. Spearheaded redesign of database schemas. Developed responsive client features. Handled deployment pipelines. Resulted in 40% reduction in load times.',
        },
      ],
    }
    const resultExp = calculateATSScore(experienceResume, mockProfile)
    expect(resultExp.breakdown.experience).toBe(20)
  })

  it('should score entry-level project fallbacks correctly', () => {
    // Fresher with no experience but has projects
    const fresherProfile: UserProfile = {
      ...mockProfile,
      experience_level: 'fresher',
    }

    const projectsResume: ParsedResume = {
      ...mockMinimalResume,
      projects: [
        {
          name: 'Portfolio',
          description: 'Developed an offline application. Integrated several APIs and optimized rendering, achieving a 15% increase in speed.',
          tech: ['React'],
          link: '',
        },
      ],
    }

    const result = calculateATSScore(projectsResume, fresherProfile)
    // 10 points for action verbs + 10 points for metrics = 20 points
    expect(result.breakdown.experience).toBe(20)
  })

  it('should score education and formatting correctly', () => {
    const fullResume: ParsedResume = {
      ...mockMinimalResume,
      education: [
        {
          institution: 'State University',
          degree: 'B.S.',
          field: 'Computer Science',
          year: '2024',
        },
      ],
    }

    const result = calculateATSScore(fullResume, mockProfile)
    // Education: 8 (base) + 2 (relevance) = 10
    expect(result.breakdown.education).toBe(10)
    // Formatting: 10 base - 3 (missing email) - 3 (missing phone) - 2 (missing summary) = 2 min score
    expect(result.breakdown.formatting).toBe(2)
  })
})
