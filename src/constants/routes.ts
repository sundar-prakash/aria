/** All application routes — single source of truth */
export const ROUTES = {
  // Public
  HOME: '/',
  LOGIN: '/login',
  SIGNUP: '/signup',
  FORGOT_PASSWORD: '/forgot-password',
  AUTH_CALLBACK: '/auth/callback',

  // Onboarding
  ONBOARDING_PROFILE: '/onboarding/profile',
  ONBOARDING_CAREER: '/onboarding/career',
  ONBOARDING_GEMINI: '/onboarding/gemini',

  // Dashboard
  DASHBOARD: '/dashboard',
  ANALYTICS: '/dashboard/analytics',
  RESUME: '/dashboard/resume',
  SETTINGS: '/dashboard/settings',

  // Interviews
  INTERVIEWS: '/dashboard/interviews',
  QUESTIONS: '/dashboard/questions',
  INTERVIEW_DETAIL: (id: string) => `/dashboard/interviews/${id}`,
  INTERVIEW_SETUP: (id: string) => `/interview/${id}/setup`,
  INTERVIEW_SESSION: (id: string) => `/interview/${id}/session`,
  INTERVIEW_FEEDBACK: (id: string) => `/interview/${id}/feedback`,
} as const
