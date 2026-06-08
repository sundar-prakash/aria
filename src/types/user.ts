// User profile domain types

export type GenderOption = 'male' | 'female' | 'non_binary' | 'prefer_not_to_say'
export type CareerStatus = 'studying' | 'graduated' | 'working' | 'career_switch'
export type ExperienceLevel = 'intern' | 'fresher' | 'junior' | 'mid' | 'senior'
export type CollegeYear = '1st' | '2nd' | '3rd' | '4th' | 'NA'
export type PreferredLanguage = 'en-IN' | 'en-US' | 'en-GB'

export interface UserProfile {
  id: string
  full_name: string
  age: number | null
  gender: GenderOption | null
  phone: string | null
  linkedin_url: string | null
  github_url: string | null
  target_role: string | null
  career_status: CareerStatus | null
  experience_level: ExperienceLevel | null
  college_name: string | null
  college_year: CollegeYear | null
  graduation_year: number | null
  current_company: string | null
  years_experience: number
  skills: string[]
  preferred_language: PreferredLanguage
  gemini_api_key: string | null
  onboarding_step: number
  is_onboarded: boolean
  created_at: string
  updated_at: string
}
