// Resume & ATS domain types

export interface ParsedContact {
  name: string
  email: string
  phone: string
  location: string
  linkedin: string
  github: string
}

export interface ParsedEducation {
  institution: string
  degree: string
  field: string
  year: string
}

export interface ParsedExperience {
  company: string
  role: string
  duration: string
  description: string
}

export interface ParsedSkills {
  technical: string[]
  soft: string[]
  tools: string[]
  languages: string[]
}

export interface ParsedProject {
  name: string
  description: string
  tech: string[]
  link: string
}

export interface ParsedCertification {
  name: string
  issuer: string
  year: string
}

export interface ParsedResume {
  contact: ParsedContact
  summary: string
  education: ParsedEducation[]
  experience: ParsedExperience[]
  skills: ParsedSkills
  projects: ParsedProject[]
  certifications: ParsedCertification[]
  achievements: string[]
}

export type ATSSuggestionType = 'add' | 'remove' | 'improve' | 'rewrite'
export type ATSSuggestionPriority = 'high' | 'medium' | 'low'
export type ATSSuggestionSection =
  | 'contact'
  | 'summary'
  | 'experience'
  | 'skills'
  | 'education'
  | 'projects'
  | 'formatting'

export interface ATSSuggestion {
  type: ATSSuggestionType
  priority: ATSSuggestionPriority
  section: ATSSuggestionSection
  message: string
  example?: string
}

export interface ATSBreakdown {
  contact: number
  summary: number
  keywords: number
  experience: number
  education: number
  skills: number
  formatting: number
}

export type ATSVerdict = 'poor' | 'needs_work' | 'good' | 'excellent'

export interface ATSResult {
  overall_score: number
  breakdown: ATSBreakdown
  matched_keywords: string[]
  missing_keywords: string[]
  suggestions: ATSSuggestion[]
  verdict: ATSVerdict
  verdict_message: string
}

export type ParseStatus = 'pending' | 'processing' | 'done' | 'failed'

export interface Resume {
  id: string
  user_id: string
  file_name: string
  file_size: number | null
  storage_path: string
  raw_text: string | null
  parsed_content: ParsedResume | null
  ats_score: number | null
  ats_breakdown: ATSBreakdown | null
  ats_suggestions: ATSSuggestion[] | null
  is_active: boolean
  parse_status: ParseStatus
  created_at: string
}
