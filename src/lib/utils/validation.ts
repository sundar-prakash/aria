import { z } from 'zod'

// ─────────────────────────────────────────────
// Auth schemas
// ─────────────────────────────────────────────

export const SignUpSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Must contain at least one uppercase letter')
    .regex(/[0-9]/, 'Must contain at least one number'),
  full_name: z.string().min(2, 'Name must be at least 2 characters').max(100),
})
export type SignUpInput = z.infer<typeof SignUpSchema>

export const LoginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
})
export type LoginInput = z.infer<typeof LoginSchema>

export const ForgotPasswordSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
})
export type ForgotPasswordInput = z.infer<typeof ForgotPasswordSchema>

// ─────────────────────────────────────────────
// Onboarding schemas
// ─────────────────────────────────────────────

export const PersonalDetailsSchema = z.object({
  full_name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  age: z.number().int().min(16, 'Must be at least 16').max(99, 'Must be under 100'),
  gender: z.enum(['male', 'female', 'non_binary', 'prefer_not_to_say']),
  phone: z
    .string()
    .regex(/^\+?[1-9]\d{9,14}$/, 'Enter a valid phone number')
    .optional()
    .or(z.literal('')),
  linkedin_url: z.string().url('Enter a valid LinkedIn URL').optional().or(z.literal('')),
  github_url: z.string().url('Enter a valid GitHub URL').optional().or(z.literal('')),
})
export type PersonalDetailsInput = z.infer<typeof PersonalDetailsSchema>

export const CareerDetailsSchema = z.object({
  target_role: z.string().min(2, 'Please specify a target role').max(100),
  career_status: z.enum(['studying', 'graduated', 'working', 'career_switch']),
  experience_level: z.enum(['intern', 'fresher', 'junior', 'mid', 'senior']),
  college_name: z.string().max(200).optional().or(z.literal('')),
  college_year: z.enum(['1st', '2nd', '3rd', '4th', 'NA']).optional().or(z.literal('')),
  graduation_year: z.number().int().min(2000).max(2035).optional().nullable().or(z.nan()),
  current_company: z.string().max(200).optional().or(z.literal('')),
  years_experience: z.number().int().min(0).max(50).default(0),
  skills: z.array(z.string()).min(1, 'Add at least one skill').max(30),
  preferred_language: z.enum(['en-IN', 'en-US', 'en-GB']).default('en-IN'),
})
export type CareerDetailsInput = z.infer<typeof CareerDetailsSchema>

export const GeminiApiKeySchema = z.object({
  api_key: z
    .string()
    .min(20, 'API key seems too short')
    .regex(/^(AIza|AQ)/, 'Gemini API keys start with "AIza" or "AQ"'),
})
export type GeminiApiKeyInput = z.infer<typeof GeminiApiKeySchema>

// ─────────────────────────────────────────────
// Resume schemas
// ─────────────────────────────────────────────

export const ResumeUploadSchema = z.object({
  file: z
    .instanceof(File)
    .refine((f) => f.type === 'application/pdf', 'Only PDF files are accepted')
    .refine((f) => f.size <= 5 * 1024 * 1024, 'File must be 5MB or less'),
})
export type ResumeUploadInput = z.infer<typeof ResumeUploadSchema>

// ─────────────────────────────────────────────
// Interview schemas
// ─────────────────────────────────────────────

export const InterviewConfigSchema = z.object({
  target_role: z.string().min(2).max(100),
  interview_type: z.enum(['technical', 'hr', 'behavioral', 'mixed', 'system_design']),
  difficulty: z.enum(['intern', 'fresher', 'junior', 'mid', 'senior']),
  total_questions: z.number().int().min(3).max(15), // Allow minimum of 3 for custom practice runs
  resume_id: z.string().uuid().optional().nullable(),
  customQuestions: z.array(z.string()).optional(),
  job_description: z.string().max(2000, 'Job description must be 2000 characters or less').optional().nullable(),
})
export type InterviewConfigInput = z.infer<typeof InterviewConfigSchema>
