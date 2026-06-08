import type { ParsedResume, ATSResult, ATSSuggestion, ATSBreakdown, ATSVerdict } from '@/types/resume'
import type { UserProfile } from '@/types/user'

const ACTION_VERBS = [
  'develop', 'design', 'build', 'implement', 'optimize', 'lead', 'manage', 
  'create', 'configure', 'achieve', 'deliver', 'improve', 'spearhead', 
  'coordinate', 'integrate', 'execute', 'resolve', 'launch'
]

/**
 * Rules-based ATS compatibility calculator.
 * Computes scores based on weights:
 * - Contact completeness: 10
 * - Summary: 10
 * - Keywords: 25
 * - Experience: 20
 * - Education: 10
 * - Skills: 15
 * - Formatting: 10
 */
export function calculateATSScore(parsedResume: ParsedResume, profile: UserProfile): ATSResult {
  const suggestions: ATSSuggestion[] = []
  
  // 1. Contact Completeness (Max 10)
  let contactScore = 0
  const c = parsedResume.contact
  if (c.name && c.name.trim().length > 0) contactScore += 2
  if (c.email && c.email.trim().length > 0) contactScore += 2
  if (c.phone && c.phone.trim().length > 0) contactScore += 2
  if (c.location && c.location.trim().length > 0) contactScore += 2
  if (c.linkedin && c.linkedin.trim().length > 0) contactScore += 1
  if (c.github && c.github.trim().length > 0) contactScore += 1

  if (!c.email || c.email.trim().length === 0) {
    suggestions.push({
      type: 'add',
      priority: 'high',
      section: 'contact',
      message: 'Add your email address so recruiters can contact you.',
      example: 'e.g. email@example.com'
    })
  }
  if (!c.phone || c.phone.trim().length === 0) {
    suggestions.push({
      type: 'add',
      priority: 'high',
      section: 'contact',
      message: 'Add a phone number to your contact details.',
      example: 'e.g. +1 (555) 019-2834'
    })
  }
  if (!c.linkedin || c.linkedin.trim().length === 0) {
    suggestions.push({
      type: 'add',
      priority: 'medium',
      section: 'contact',
      message: 'Include a LinkedIn profile link to showcase your professional network.',
      example: 'e.g. linkedin.com/in/username'
    })
  }
  if (!c.github || c.github.trim().length === 0) {
    suggestions.push({
      type: 'add',
      priority: 'low',
      section: 'contact',
      message: 'Include a GitHub profile link to showcase your code repositories.',
      example: 'e.g. github.com/username'
    })
  }

  // 2. Summary (Max 10)
  let summaryScore = 0
  const summaryText = parsedResume.summary || ''
  const summaryLength = summaryText.trim().length
  if (summaryLength > 100) {
    summaryScore += 5
  } else if (summaryLength >= 50) {
    summaryScore += 3
  }

  const role = profile.target_role || ''
  if (role && summaryText.toLowerCase().includes(role.toLowerCase())) {
    summaryScore += 5
  }

  if (summaryLength === 0) {
    suggestions.push({
      type: 'add',
      priority: 'high',
      section: 'summary',
      message: 'Add a professional summary or career objective at the top of your resume.',
      example: 'e.g. "Detail-oriented Software Engineer with 2+ years of experience specializing in web development..."'
    })
  } else if (summaryLength < 100) {
    suggestions.push({
      type: 'improve',
      priority: 'medium',
      section: 'summary',
      message: 'Expand your professional summary to at least 100 characters to highlight key strengths.'
    })
  }
  if (role && summaryLength > 0 && !summaryText.toLowerCase().includes(role.toLowerCase())) {
    suggestions.push({
      type: 'improve',
      priority: 'medium',
      section: 'summary',
      message: `Tailor your professional summary to explicitly mention your target role: "${role}".`
    })
  }

  // 3. Keywords Matching (Max 25)
  const profileSkills = profile.skills || []
  const matchedKeywords: string[] = []
  const missingKeywords: string[] = []
  let keywordsScore = 0

  if (profileSkills.length === 0) {
    keywordsScore = 25
  } else {
    // Collect all words and texts from the resume for a broad text match
    const resumeSkillsArray = [
      ...(parsedResume.skills?.technical || []),
      ...(parsedResume.skills?.soft || []),
      ...(parsedResume.skills?.tools || []),
      ...(parsedResume.skills?.languages || [])
    ]
    const resumeTexts = [
      parsedResume.summary || '',
      ...parsedResume.experience.map(e => `${e.role} ${e.description}`),
      ...parsedResume.projects.map(p => `${p.name} ${p.description} ${p.tech.join(' ')}`),
      ...resumeSkillsArray
    ].join(' ').toLowerCase()

    profileSkills.forEach(skill => {
      const normalizedSkill = skill.toLowerCase()
      if (resumeTexts.includes(normalizedSkill)) {
        matchedKeywords.push(skill)
      } else {
        missingKeywords.push(skill)
      }
    })

    const matchRatio = matchedKeywords.length / profileSkills.length
    keywordsScore = Math.round(matchRatio * 25)

    if (missingKeywords.length > 0) {
      suggestions.push({
        type: 'add',
        priority: 'high',
        section: 'skills',
        message: `Include missing target-role keywords in your skills or description sections: ${missingKeywords.slice(0, 5).join(', ')}.`,
        example: `Add skills like ${missingKeywords.slice(0, 3).join(', ')}.`
      })
    }
  }

  // 4. Experience (Max 20)
  let experienceScore = 0
  const expCount = parsedResume.experience?.length || 0
  const projCount = parsedResume.projects?.length || 0
  const isEntryLevel = profile.experience_level === 'intern' || profile.experience_level === 'fresher'

  if (expCount > 0) {
    const descriptions = parsedResume.experience.map(e => e.description).join(' ').toLowerCase()
    
    // Check Action Verbs
    let verbCount = 0
    ACTION_VERBS.forEach(verb => {
      if (descriptions.includes(verb)) verbCount++
    })
    const verbPoints = verbCount >= 4 ? 10 : verbCount >= 2 ? 6 : 3
    experienceScore += verbPoints

    // Check Impact Metrics (numbers followed by keywords or percent/currency symbols)
    const hasMetrics = /[\d]+%|[\d]+\+?[\s]*(?:users|customers|revenue|sales|leads|dollars|percent|speed|reduction|savings|employees|projects)/i.test(descriptions) || /\$[\d]+/i.test(descriptions)
    const metricPoints = hasMetrics ? 10 : 0
    experienceScore += metricPoints

    if (verbCount < 4) {
      suggestions.push({
        type: 'rewrite',
        priority: 'medium',
        section: 'experience',
        message: 'Start bullet points in your experience section with strong action verbs.',
        example: 'e.g. Use "Spearheaded", "Optimized", "Redesigned" instead of "Responsible for"'
      })
    }
    if (!hasMetrics) {
      suggestions.push({
        type: 'improve',
        priority: 'high',
        section: 'experience',
        message: 'Add quantifiable metrics and results to your experience bullet points to show business impact.',
        example: 'e.g. "Optimized API load time by 35%" instead of "Worked on improving page speeds"'
      })
    }
  } else if (isEntryLevel) {
    // If intern/fresher and no experience, evaluate projects
    if (projCount > 0) {
      const descriptions = parsedResume.projects.map(p => p.description).join(' ').toLowerCase()
      let verbCount = 0
      ACTION_VERBS.forEach(verb => {
        if (descriptions.includes(verb)) verbCount++
      })
      const verbPoints = verbCount >= 3 ? 10 : verbCount >= 1 ? 6 : 3
      experienceScore += verbPoints

      const hasMetrics = /[\d]+%|[\d]+/i.test(descriptions) || /\$[\d]+/i.test(descriptions)
      const metricPoints = hasMetrics ? 10 : 4
      experienceScore += metricPoints

      if (!hasMetrics) {
        suggestions.push({
          type: 'improve',
          priority: 'medium',
          section: 'projects',
          message: 'Add metrics to your project descriptions (e.g., test coverage, speedups, user count).'
        })
      }
    } else {
      experienceScore = 8 // Base for fresher with no projects/experience
      suggestions.push({
        type: 'add',
        priority: 'high',
        section: 'projects',
        message: 'Add a personal projects section to demonstrate your technical hands-on skills.'
      })
    }
  } else {
    // Experienced professional with no experience section
    experienceScore = 0
    suggestions.push({
      type: 'add',
      priority: 'high',
      section: 'experience',
      message: 'Add a professional experience section to outline your work history.'
    })
  }

  // 5. Education (Max 10)
  let educationScore = 0
  const eduCount = parsedResume.education?.length || 0
  if (eduCount > 0) {
    educationScore += 8
    // Check if degree/field has relevant terms
    const eduText = parsedResume.education.map(e => `${e.degree} ${e.field}`).join(' ').toLowerCase()
    const targetTerms = ['computer', 'science', 'engineering', 'technology', 'math', 'business', 'information', 'software']
    const hasRelevance = targetTerms.some(term => eduText.includes(term))
    if (hasRelevance) educationScore += 2
  } else {
    suggestions.push({
      type: 'add',
      priority: 'high',
      section: 'education',
      message: 'Add an education section with degree, institution, and graduation year details.'
    })
  }

  // 6. Skills Section (Max 15)
  let skillsScore = 0
  const techSkillsCount = parsedResume.skills?.technical?.length || 0
  const softSkillsCount = parsedResume.skills?.soft?.length || 0
  
  if (techSkillsCount >= 5) {
    skillsScore += 10
  } else if (techSkillsCount >= 1) {
    skillsScore += 5
  }

  if (softSkillsCount >= 2) {
    skillsScore += 5
  } else if (softSkillsCount >= 1) {
    skillsScore += 3
  }

  if (techSkillsCount < 5) {
    suggestions.push({
      type: 'add',
      priority: 'high',
      section: 'skills',
      message: 'List at least 5 technical skills relevant to your target role.'
    })
  }
  if (softSkillsCount < 2) {
    suggestions.push({
      type: 'add',
      priority: 'low',
      section: 'skills',
      message: 'Add a couple of key professional or communication skills to show well-rounded capabilities.'
    })
  }

  // 7. Formatting (Max 10)
  let formattingScore = 10
  if (!c.email || c.email.trim().length === 0) formattingScore -= 3
  if (!c.phone || c.phone.trim().length === 0) formattingScore -= 3
  if (summaryLength === 0) formattingScore -= 2
  if (expCount === 0 && !isEntryLevel) formattingScore -= 2
  
  formattingScore = Math.max(2, formattingScore)

  if (formattingScore < 8) {
    suggestions.push({
      type: 'improve',
      priority: 'medium',
      section: 'formatting',
      message: 'Ensure your resume uses a clean, standard single-column layout with standard section headers.'
    })
  }

  // 8. Overall & Verdict
  const overall_score = contactScore + summaryScore + keywordsScore + experienceScore + educationScore + skillsScore + formattingScore
  
  let verdict: ATSVerdict = 'needs_work'
  let verdict_message = ''
  if (overall_score >= 75) {
    verdict = 'excellent'
    verdict_message = 'Your resume is highly optimized for ATS parsers and closely aligns with the target role. Focus on minor refinements or polish.'
  } else if (overall_score >= 60) {
    verdict = 'good'
    verdict_message = 'Your resume is strong and shows solid alignment. Adding some impact metrics and missing key skills will elevate it further.'
  } else if (overall_score >= 40) {
    verdict = 'needs_work'
    verdict_message = 'Your resume needs moderate revisions. Ensure all main sections (experience, contact, specific skills) are fully populated and match the job profile.'
  } else {
    verdict = 'poor'
    verdict_message = 'Your resume is missing critical formatting elements or content sections. Use the recommendations below to restructure it from scratch.'
  }

  const breakdown: ATSBreakdown = {
    contact: contactScore,
    summary: summaryScore,
    keywords: keywordsScore,
    experience: experienceScore,
    education: educationScore,
    skills: skillsScore,
    formatting: formattingScore
  }

  return {
    overall_score,
    breakdown,
    matched_keywords: matchedKeywords,
    missing_keywords: missingKeywords,
    suggestions: suggestions.sort((a, b) => {
      const priorities = { high: 1, medium: 2, low: 3 }
      return priorities[a.priority] - priorities[b.priority]
    }),
    verdict,
    verdict_message
  }
}
