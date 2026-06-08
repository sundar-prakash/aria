import { create } from 'zustand'

export interface OnboardingState {
  // Step 1: Personal Details
  full_name: string
  age: number | ''
  gender: string
  phone: string
  linkedin_url: string
  github_url: string

  // Step 2: Career Details
  target_role: string
  career_status: string
  experience_level: string
  college_name: string
  college_year: string
  graduation_year: number | ''
  current_company: string
  years_experience: number
  skills: string[]
  preferred_language: string

  // Actions
  setPersonalDetails: (details: Partial<OnboardingState>) => void
  setCareerDetails: (details: Partial<OnboardingState>) => void
  reset: () => void
}

const initialState: Omit<OnboardingState, 'setPersonalDetails' | 'setCareerDetails' | 'reset'> = {
  full_name: '',
  age: '',
  gender: '',
  phone: '',
  linkedin_url: '',
  github_url: '',
  target_role: '',
  career_status: '',
  experience_level: '',
  college_name: '',
  college_year: '',
  graduation_year: '',
  current_company: '',
  years_experience: 0,
  skills: [],
  preferred_language: 'en-IN',
}

export const useOnboardingStore = create<OnboardingState>((set) => ({
  ...initialState,
  setPersonalDetails: (details) => set((state) => ({ ...state, ...details })),
  setCareerDetails: (details) => set((state) => ({ ...state, ...details })),
  reset: () => set(initialState),
}))
