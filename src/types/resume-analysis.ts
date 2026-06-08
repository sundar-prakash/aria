// Comprehensive resume analysis types

export type CheckStatus = 'pass' | 'fail' | 'warn'

export interface AnalysisCheck {
  label: string
  status: CheckStatus
  value: string
  detail: string
}

// --- Document Synopsis ---
export interface DocumentSynopsis {
  atsCompliance: AnalysisCheck
  fileType: AnalysisCheck
  fileSize: AnalysisCheck
  pageCount: AnalysisCheck
  wordCount: AnalysisCheck
}

// --- Data Identification ---
export interface DataIdentification {
  phoneNumber: AnalysisCheck
  emailAddress: AnalysisCheck
  linkedInUrl: AnalysisCheck
  education: AnalysisCheck
  workHistory: AnalysisCheck
  skillsAchievements: AnalysisCheck
  dateFormatting: AnalysisCheck
}

// --- Lexical Analysis ---
export interface LexicalAnalysis {
  personalPronouns: AnalysisCheck & { found: string[] }
  numericizedData: AnalysisCheck & { count: number }
  vocabularyLevel: AnalysisCheck & { score: number }
  readingLevel: AnalysisCheck & { score: number }
  commonWords: AnalysisCheck & { words: { word: string; count: number }[] }
}

// --- Semantic Analysis ---
export interface SemanticAnalysis {
  measurableAchievements: AnalysisCheck & { achievements: string[] }
  softSkills: AnalysisCheck & { skills: string[] }
  hardSkills: AnalysisCheck & { skills: string[] }
  skillsEfficiencyRatio: AnalysisCheck & { ratio: number }
}

// --- Full Analysis ---
export interface ResumeAnalysis {
  synopsis: DocumentSynopsis
  dataIdentification: DataIdentification
  lexicalAnalysis: LexicalAnalysis
  semanticAnalysis: SemanticAnalysis
}
