import type { ParsedResume } from '@/types/resume'
import type {
  ResumeAnalysis,
  DocumentSynopsis,
  DataIdentification,
  LexicalAnalysis,
  SemanticAnalysis,
  AnalysisCheck,
  CheckStatus,
} from '@/types/resume-analysis'

// ─── Constants ───────────────────────────────────────────────────────────────

const STOP_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
  'of', 'with', 'by', 'from', 'is', 'was', 'are', 'were', 'be', 'been',
  'being', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would',
  'could', 'should', 'may', 'might', 'can', 'shall', 'that', 'which',
  'who', 'whom', 'this', 'these', 'those', 'it', 'its', 'as', 'if',
  'not', 'no', 'nor', 'so', 'yet', 'also', 'than', 'then', 'just',
  'about', 'up', 'out', 'into', 'over', 'after', 'before', 'between',
  'under', 'through', 'during', 'each', 'all', 'both', 'few', 'more',
  'most', 'other', 'some', 'such', 'only', 'own', 'same', 'very',
  'using', 'via', 'across', 'while', 'ensure', 'based', 'including',
])

const PERSONAL_PRONOUNS = [
  'i', 'me', 'my', 'mine', 'myself',
  'we', 'us', 'our', 'ours', 'ourselves',
]

const KNOWN_SOFT_SKILLS = [
  'adaptability', 'attention to detail', 'collaboration', 'communication',
  'conflict resolution', 'creativity', 'critical thinking', 'decision making',
  'delegation', 'empathy', 'flexibility', 'initiative', 'interpersonal',
  'leadership', 'mentoring', 'motivation', 'negotiation', 'networking',
  'organization', 'patience', 'persuasion', 'planning', 'presentation',
  'problem-solving', 'problem solving', 'project management', 'public speaking',
  'reliability', 'resilience', 'resourcefulness', 'self-motivation',
  'strategic thinking', 'stress management', 'teamwork', 'team leadership',
  'time management', 'verbal communication', 'work ethic', 'written communication',
  'analytical', 'cross-functional', 'cross-functional collaboration',
  'critical', 'results-driven', 'result-oriented', 'reliable',
]

const KNOWN_HARD_SKILLS = [
  'aws', 'azure', 'gcp', 'docker', 'kubernetes', 'terraform', 'ansible',
  'jenkins', 'ci/cd', 'git', 'github', 'gitlab', 'linux', 'nginx', 'apache',
  'python', 'javascript', 'typescript', 'java', 'c++', 'c#', 'go', 'rust',
  'ruby', 'php', 'swift', 'kotlin', 'dart', 'scala', 'r', 'matlab',
  'react', 'angular', 'vue', 'next.js', 'nextjs', 'nuxt', 'svelte',
  'node.js', 'nodejs', 'express', 'nestjs', 'fastify', 'django', 'flask',
  'spring', 'rails', 'laravel', '.net', 'asp.net',
  'html', 'html5', 'css', 'css3', 'sass', 'less', 'tailwind', 'tailwindcss',
  'bootstrap', 'material ui', 'chakra',
  'sql', 'mysql', 'postgresql', 'mongodb', 'redis', 'elasticsearch',
  'dynamodb', 'firebase', 'supabase', 'sqlite', 'oracle', 'cassandra',
  'graphql', 'rest', 'restful', 'grpc', 'websocket', 'api',
  'flutter', 'react native', 'swift ui', 'swiftui', 'jetpack compose',
  'tensorflow', 'pytorch', 'keras', 'scikit-learn', 'pandas', 'numpy',
  'machine learning', 'deep learning', 'nlp', 'computer vision', 'ai',
  'data science', 'data analysis', 'data engineering', 'etl', 'spark',
  'hadoop', 'kafka', 'rabbitmq', 'microservices', 'serverless',
  'agile', 'scrum', 'kanban', 'jira', 'confluence',
  'figma', 'sketch', 'adobe', 'photoshop', 'illustrator',
  'testing', 'jest', 'playwright', 'cypress', 'selenium', 'junit',
  'devops', 'sre', 'monitoring', 'grafana', 'prometheus', 'datadog',
  'security', 'oauth', 'jwt', 'ssl', 'encryption',
  'erp', 'odoo', 'zoho', 'sap', 'salesforce', 'woocommerce',
  'english', 'hindi', 'tamil', 'spanish', 'french', 'german', 'mandarin',
  'mobile', 'engineering', 'pipelines', 'webhooks', 'swagger', 'postman',
  'ecs', 'fargate', 's3', 'cloudfront', 'cognito', 'ses', 'sns', 'sqs', 'lambda',
  'vercel', 'netlify', 'heroku', 'digital ocean',
]

// ─── Core Helper Functions ───────────────────────────────────────────────────

/**
 * Counts the number of syllables in a given word.
 * @param word - The word to count syllables for
 * @returns The estimated number of syllables
 */
export function countSyllables(word: string): number {
  const w = word.toLowerCase().replace(/[^a-z]/g, '')
  if (w.length <= 3) return 1
  const vowelGroups = w.match(/[aeiouy]+/g)
  let count = vowelGroups ? vowelGroups.length : 1
  if (w.endsWith('e') && count > 1) count--
  if (w.endsWith('le') && w.length > 3 && !/[aeiouy]/.test(w[w.length - 3])) count++
  return Math.max(1, count)
}

/**
 * Extracts individual words from text, preserving hyphens and apostrophes.
 * @param text - The raw text
 * @returns Array of words in lowercase
 */
export function getWords(text: string): string[] {
  return text.toLowerCase().match(/[a-z''-]+/g) || []
}

/**
 * Splits text into an array of sentences.
 * @param text - The raw text
 * @returns Array of sentences
 */
export function getSentences(text: string): string[] {
  return text.split(/[.!?]+/).filter((s) => s.trim().length > 5)
}

/**
 * Helper to construct an AnalysisCheck object.
 */
function check(
  label: string,
  status: CheckStatus,
  value: string,
  detail: string,
): AnalysisCheck {
  return { label, status, value, detail }
}

// ─── Data Identification Helpers ────────────────────────────────────────────

function detectPhoneNumber(rawText: string): string {
  const phoneRegex = /(?:\+?\d{1,3}[-.\s]?)?\(?\d{2,4}\)?[-.\s]?\d{3,4}[-.\s]?\d{3,4}/
  const phoneMatch = rawText.match(phoneRegex)
  return phoneMatch?.[0]?.replace(/\D/g, '') || ''
}

function detectEmailAddress(rawText: string): string {
  const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/
  const emailMatch = rawText.match(emailRegex)
  return emailMatch?.[0] || ''
}

function detectLinkedInUrl(rawText: string): string {
  const linkedinRegex = /(?:linkedin\.com\/in\/[\w-]+|linkedin\.com\/[\w-]+)/i
  const linkedinMatch = rawText.match(linkedinRegex)
  return linkedinMatch?.[0] || ''
}

function countDateFormatMatches(rawText: string): number {
  const datePatterns = [
    /(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{4}/gi,
    /\d{1,2}\/\d{4}/g,
    /\d{4}\s*[-–—]\s*(?:\d{4}|present|current)/gi,
    /(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{4}\s*[-–—]/gi,
  ]
  return datePatterns.reduce((count, regex) => count + (rawText.match(regex)?.length || 0), 0)
}

// ─── Lexical Helpers ────────────────────────────────────────────────────────

function analyzePersonalPronouns(words: string[]) {
  const foundPronouns: string[] = []
  const wordSet = new Set(words)
  PERSONAL_PRONOUNS.forEach((p) => {
    if (wordSet.has(p)) foundPronouns.push(p)
  })
  const pronounCount = words.filter((w) => PERSONAL_PRONOUNS.includes(w)).length
  return { foundPronouns, pronounCount }
}

function analyzeVocabularyLevel(words: string[], totalWords: number) {
  const totalSyllables = words.reduce((sum, w) => sum + countSyllables(w), 0)
  const avgSyllablesPerWord = totalSyllables / totalWords
  const vocabScore = Math.min(10, Math.max(0, ((avgSyllablesPerWord - 1.0) / 1.5) * 10))
  return Math.round(vocabScore * 10) / 10
}

function analyzeReadingLevel(words: string[], totalWords: number, sentences: string[]) {
  const totalSentences = sentences.length || 1
  const totalSyllables = words.reduce((sum, w) => sum + countSyllables(w), 0)
  const avgWordsPerSentence = totalWords / totalSentences
  const fkGrade = 0.39 * avgWordsPerSentence + 11.8 * (totalSyllables / totalWords) - 15.59
  const readingScore = Math.min(10, Math.max(0, Math.round(Math.max(0, fkGrade)) / 2))
  return Math.round(readingScore * 10) / 10
}

function extractCommonWords(words: string[]) {
  const wordFreq: Record<string, number> = {}
  words.forEach((w) => {
    if (w.length > 2 && !STOP_WORDS.has(w)) {
      wordFreq[w] = (wordFreq[w] || 0) + 1
    }
  })
  return Object.entries(wordFreq)
    .filter(([, count]) => count >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([word, count]) => ({ word: word.charAt(0).toUpperCase() + word.slice(1), count }))
}

// ─── Semantic Helpers ────────────────────────────────────────────────────────

function extractMeasurableAchievements(rawText: string): string[] {
  const achievementPatterns = [
    /\d+[%+]?\s*(?:increase|decrease|reduction|improvement|growth|faster|savings|revenue|users|customers)/gi,
    /(?:achieved|delivered|generated|saved|reduced|increased|improved|drove|boosted)\s+.*?\d+/gi,
    /\$[\d,]+/g,
    /\d+\+?\s*(?:years|months|projects|clients|team|members|employees)/gi,
    /\d+[xX]\s*(?:faster|higher|more|better|growth)/gi,
    /(?:100%|99\.\d+%)/g,
  ]

  const achievementsSet = new Set<string>()
  achievementPatterns.forEach((regex) => {
    const matches = rawText.match(regex) || []
    matches.forEach((m) => {
      const idx = rawText.indexOf(m)
      const start = Math.max(0, idx - 20)
      const end = Math.min(rawText.length, idx + m.length + 40)
      const context = rawText.slice(start, end).replace(/\n/g, ' ').trim()
      if (context.length > 10) achievementsSet.add(context)
    })
  })
  return Array.from(achievementsSet).slice(0, 12)
}

function extractSoftSkills(lowerText: string): string[] {
  const detectedSoft: string[] = []
  KNOWN_SOFT_SKILLS.forEach((skill) => {
    if (lowerText.includes(skill.toLowerCase())) {
      detectedSoft.push(skill.split(' ').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' '))
    }
  })
  return [...new Set(detectedSoft)]
}

function extractHardSkills(rawText: string, lowerText: string): string[] {
  const detectedHard: string[] = []
  KNOWN_HARD_SKILLS.forEach((skill) => {
    const skillLower = skill.toLowerCase()
    if (skillLower.length <= 3) {
      const regex = new RegExp(`\\b${skillLower.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i')
      if (regex.test(rawText)) {
        detectedHard.push(skill.toUpperCase().length <= 3 ? skill.toUpperCase() : skill.charAt(0).toUpperCase() + skill.slice(1))
      }
    } else if (lowerText.includes(skillLower)) {
      detectedHard.push(skill.split(/[\s-]/).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(skill.includes('-') ? '-' : ' '))
    }
  })
  return [...new Set(detectedHard)]
}

// ─── Analysis Section Builders ──────────────────────────────────────────────

/**
 * Analyzes the basic document metrics (ATS compatibility, length, type).
 */
export function analyzeDocumentSynopsis(
  rawText: string,
  fileSize: number | null,
  atsScore: number | null,
): DocumentSynopsis {
  const wordCount = rawText.split(/\s+/).filter(Boolean).length
  const estimatedPages = Math.max(1, Math.round(wordCount / 500))
  const fileSizeKB = fileSize ? Math.round(fileSize / 1024) : 0

  return {
    atsCompliance: check('ATS Compliance', (atsScore ?? 0) >= 40 ? 'pass' : 'fail', (atsScore ?? 0) >= 40 ? 'Compliant' : 'Non-compliant', (atsScore ?? 0) >= 40 ? 'Your resume appears to be compliant with applicant tracking systems. Awesome!' : 'Your resume may have formatting issues that ATS systems struggle to parse.'),
    fileType: check('File Type', 'pass', 'PDF document', 'This is one of the standard file types used for resumes. Great!'),
    fileSize: check('File Size', fileSizeKB <= 5120 ? 'pass' : 'warn', fileSize ? `${fileSizeKB} KB` : 'Unknown', fileSizeKB <= 5120 ? 'This is small enough to likely avoid any transmission issues.' : 'Your file is over 5MB. Some ATS systems may reject large files.'),
    pageCount: check('Page Count', estimatedPages <= 2 ? 'pass' : 'warn', `${estimatedPages} page${estimatedPages !== 1 ? 's' : ''}`, estimatedPages === 1 ? 'Great job! This matches the page count of the most effective resumes.' : estimatedPages === 2 ? 'Two pages is acceptable for experienced professionals.' : 'Consider condensing your resume to 1-2 pages for better ATS compatibility.'),
    wordCount: check('Word Count', wordCount >= 300 && wordCount <= 800 ? 'pass' : 'warn', `${wordCount} words`, wordCount >= 300 && wordCount <= 800 ? 'Great job! This matches the word count of the most effective resumes.' : wordCount < 300 ? 'Your resume seems too short. Consider adding more detail to your experience and skills.' : 'Your resume is quite long. Consider being more concise.'),
  }
}

/**
 * Checks for the presence of key contact details and standard sections.
 */
export function analyzeDataIdentification(
  rawText: string,
  parsed: ParsedResume,
): DataIdentification {
  const detectedPhone = detectPhoneNumber(rawText)
  const detectedEmail = detectEmailAddress(rawText)
  const detectedLinkedin = detectLinkedInUrl(rawText)
  const dateMatches = countDateFormatMatches(rawText)

  const hasEducation = parsed.education && parsed.education.length > 0
  const hasExperience = parsed.experience && parsed.experience.length > 0
  const hasSkills = (parsed.skills?.technical?.length || 0) > 0 || (parsed.skills?.soft?.length || 0) > 0 || (parsed.achievements?.length || 0) > 0

  return {
    phoneNumber: check('Phone Number', detectedPhone ? 'pass' : 'fail', detectedPhone || 'Not detected', detectedPhone ? `We have successfully detected your phone number on your resume as: ${detectedPhone}` : 'We could not detect a phone number. Add one so recruiters can reach you.'),
    emailAddress: check('E-mail Address', detectedEmail ? 'pass' : 'fail', detectedEmail || 'Not detected', detectedEmail ? `We have successfully detected your e-mail address on your resume as: ${detectedEmail}` : 'We could not detect an email address. This is critical for recruiter contact.'),
    linkedInUrl: check('LinkedIn URL', detectedLinkedin ? 'pass' : 'warn', detectedLinkedin || 'Not detected', detectedLinkedin ? `We have successfully detected the URL to your LinkedIn profile as: ${detectedLinkedin}` : 'Consider adding your LinkedIn profile URL to your resume.'),
    education: check('Education', hasEducation ? 'pass' : 'fail', hasEducation ? 'Detected' : 'Not detected', hasEducation ? 'We have successfully detected an Education section on your resume. Fantastic!' : 'No education section detected. Add your educational background.'),
    workHistory: check('Work History', hasExperience ? 'pass' : 'warn', hasExperience ? 'Detected' : 'Not detected', hasExperience ? 'We have successfully detected a Work History section on your resume. Awesome!' : 'No work history detected. Add your professional experience.'),
    skillsAchievements: check('Skills / Achievements', hasSkills ? 'pass' : 'fail', hasSkills ? 'Detected' : 'Not detected', hasSkills ? 'We have successfully detected a Skills/Achievements section on your resume. Superb!' : 'No skills section detected. List your key technical and soft skills.'),
    dateFormatting: check('Date Formatting', dateMatches >= 2 ? 'pass' : 'warn', dateMatches >= 2 ? 'Conventional' : 'Needs review', dateMatches >= 2 ? 'The dates on your resume appear to be formatted in a conventional manner. Great!' : 'Some dates may not be formatted consistently. Use formats like "Jan 2024 — Present".'),
  }
}

/**
 * Analyzes the lexical features (vocabulary level, reading level, repetition).
 */
export function analyzeLexical(rawText: string): LexicalAnalysis {
  const words = getWords(rawText)
  const sentences = getSentences(rawText)
  const totalWords = words.length || 1

  const { foundPronouns, pronounCount } = analyzePersonalPronouns(words)
  const numericCount = (rawText.match(/\d+[%+]?|\$[\d,]+/g) || []).length
  const vocabRounded = analyzeVocabularyLevel(words, totalWords)
  const readingRounded = analyzeReadingLevel(words, totalWords, sentences)
  const commonWords = extractCommonWords(words)

  return {
    personalPronouns: {
      ...check('Personal Pronouns', pronounCount === 0 ? 'pass' : 'warn', pronounCount === 0 ? 'None detected' : `${pronounCount} found`, pronounCount === 0 ? 'We did not detect any personal pronouns on your resume. Perfect job!' : `Found ${pronounCount} personal pronouns (${foundPronouns.join(', ')}). Remove them for a more professional tone.`),
      found: foundPronouns,
    },
    numericizedData: {
      ...check('Numericized Data', numericCount >= 3 ? 'pass' : numericCount >= 1 ? 'warn' : 'fail', `${numericCount} instances`, numericCount >= 3 ? "You've done your due diligence to numericize your results. Good stuff!" : 'Add more quantified results (percentages, dollar amounts, counts) to strengthen impact.'),
      count: numericCount,
    },
    vocabularyLevel: {
      ...check('Vocabulary Level', vocabRounded >= 4 && vocabRounded <= 8 ? 'pass' : 'warn', `${vocabRounded} out of 10`, vocabRounded >= 4 && vocabRounded <= 8 ? `The vocabulary level on your resume is a ${vocabRounded} out of 10. Magnificent!` : vocabRounded < 4 ? 'Your vocabulary is quite basic. Consider using more industry-specific terminology.' : 'Your vocabulary may be overly complex. Simplify for better ATS readability.'),
      score: vocabRounded,
    },
    readingLevel: {
      ...check('Reading Level', readingRounded >= 3 && readingRounded <= 7 ? 'pass' : 'warn', `${readingRounded} out of 10`, readingRounded >= 3 && readingRounded <= 7 ? `The reading level on your resume is a ${readingRounded} out of 10. Magnificent!` : readingRounded < 3 ? 'Your resume reads at a very basic level. Add more technical depth.' : 'Your resume may be too complex. Consider simplifying sentence structure.'),
      score: readingRounded,
    },
    commonWords: {
      ...check('Common Words', commonWords.length >= 3 ? 'pass' : 'warn', `${commonWords.length} recurring words`, commonWords.length >= 3 ? 'The following are some of the most frequently-used words on your resume. Each helps represent the archetype you are attempting to take on as a job seeker.' : 'Your resume lacks recurring keywords. Repeat key skills and role-specific terms.'),
      words: commonWords,
    },
  }
}

/**
 * Analyzes the semantic depth (hard/soft skills, measurable achievements).
 */
export function analyzeSemantic(rawText: string): SemanticAnalysis {
  const lowerText = rawText.toLowerCase()
  const words = getWords(rawText)
  const totalWords = words.length || 1

  const achievements = extractMeasurableAchievements(rawText)
  const uniqueSoft = extractSoftSkills(lowerText)
  const uniqueHard = extractHardSkills(rawText, lowerText)

  const totalSkills = uniqueSoft.length + uniqueHard.length
  const ratio = Math.round((totalSkills / totalWords) * 100 * 100) / 100

  return {
    measurableAchievements: {
      ...check('Measurable Achievements', achievements.length >= 3 ? 'pass' : achievements.length >= 1 ? 'warn' : 'fail', `${achievements.length} detected`, achievements.length >= 3 ? `Your resume contains around ${achievements.length} measurable achievements. Excellent!` : 'Add more quantifiable achievements (percentages, dollar amounts, user counts) to demonstrate impact.'),
      achievements,
    },
    softSkills: {
      ...check('Soft Skills', uniqueSoft.length >= 5 ? 'pass' : uniqueSoft.length >= 2 ? 'warn' : 'fail', `${uniqueSoft.length} detected`, uniqueSoft.length >= 5 ? `Your resume contains a total of around ${uniqueSoft.length} soft skills. Superb!` : 'Add more soft skills like leadership, communication, and teamwork.'),
      skills: uniqueSoft,
    },
    hardSkills: {
      ...check('Hard Skills', uniqueHard.length >= 10 ? 'pass' : uniqueHard.length >= 5 ? 'warn' : 'fail', `${uniqueHard.length} detected`, uniqueHard.length >= 10 ? `Your resume contains a total of around ${uniqueHard.length} hard skills. Awesome!` : 'Add more technical and industry-specific skills to strengthen your resume.'),
      skills: uniqueHard,
    },
    skillsEfficiencyRatio: {
      ...check('Skills Efficiency Ratio', ratio >= 1.5 ? 'pass' : ratio >= 0.8 ? 'warn' : 'fail', ratio.toFixed(2), ratio >= 1.5 ? `The skills efficiency ratio of your resume is ${ratio.toFixed(2)}. Fabulous!` : 'Your skills-to-word ratio is low. Incorporate more skill keywords naturally into descriptions.'),
      ratio,
    },
  }
}

// ─── Main Export ──────────────────────────────────────────────────────────────

/**
 * Performs a comprehensive client-side analysis of a resume.
 *
 * @param rawText - The raw text extracted from the resume PDF
 * @param parsed - The Gemini-parsed structured resume content
 * @param fileSize - File size in bytes (from upload)
 * @param atsScore - The ATS score (0-100) from Gemini or local calculator
 * @returns Comprehensive resume analysis results
 */
export function analyzeResume(
  rawText: string,
  parsed: ParsedResume,
  fileSize: number | null,
  atsScore: number | null,
): ResumeAnalysis {
  return {
    synopsis: analyzeDocumentSynopsis(rawText, fileSize, atsScore),
    dataIdentification: analyzeDataIdentification(rawText, parsed),
    lexicalAnalysis: analyzeLexical(rawText),
    semanticAnalysis: analyzeSemantic(rawText),
  }
}
