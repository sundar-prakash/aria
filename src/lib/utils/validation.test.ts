import { describe, it, expect } from 'vitest'
import {
  SignUpSchema,
  LoginSchema,
  ForgotPasswordSchema,
  PersonalDetailsSchema,
  CareerDetailsSchema,
  GeminiApiKeySchema,
  ResumeUploadSchema,
} from './validation'

describe('SignUpSchema', () => {
  it('accepts valid signup data', () => {
    const result = SignUpSchema.safeParse({
      email: 'test@example.com',
      password: 'Password1!',
      full_name: 'John Doe',
    })
    expect(result.success).toBe(true)
  })

  it('rejects invalid email', () => {
    const result = SignUpSchema.safeParse({ email: 'notanemail', password: 'Password1!', full_name: 'John' })
    expect(result.success).toBe(false)
  })

  it('rejects password without uppercase', () => {
    const result = SignUpSchema.safeParse({ email: 'a@b.com', password: 'password1!', full_name: 'John' })
    expect(result.success).toBe(false)
  })

  it('rejects password without number', () => {
    const result = SignUpSchema.safeParse({ email: 'a@b.com', password: 'Password!', full_name: 'John' })
    expect(result.success).toBe(false)
  })

  it('rejects password shorter than 8 chars', () => {
    const result = SignUpSchema.safeParse({ email: 'a@b.com', password: 'P1!', full_name: 'John' })
    expect(result.success).toBe(false)
  })

  it('rejects name shorter than 2 chars', () => {
    const result = SignUpSchema.safeParse({ email: 'a@b.com', password: 'Password1!', full_name: 'J' })
    expect(result.success).toBe(false)
  })
})

describe('LoginSchema', () => {
  it('accepts valid login data', () => {
    expect(LoginSchema.safeParse({ email: 'a@b.com', password: 'any' }).success).toBe(true)
  })

  it('rejects empty password', () => {
    expect(LoginSchema.safeParse({ email: 'a@b.com', password: '' }).success).toBe(false)
  })
})

describe('ForgotPasswordSchema', () => {
  it('accepts valid email', () => {
    expect(ForgotPasswordSchema.safeParse({ email: 'a@b.com' }).success).toBe(true)
  })

  it('rejects invalid email', () => {
    expect(ForgotPasswordSchema.safeParse({ email: 'not-email' }).success).toBe(false)
  })
})

describe('PersonalDetailsSchema', () => {
  const valid = {
    full_name: 'Ravi Kumar',
    age: 22,
    gender: 'male' as const,
    phone: '',
    linkedin_url: '',
    github_url: '',
  }

  it('accepts valid personal details', () => {
    expect(PersonalDetailsSchema.safeParse(valid).success).toBe(true)
  })

  it('rejects age < 16', () => {
    expect(PersonalDetailsSchema.safeParse({ ...valid, age: 15 }).success).toBe(false)
  })

  it('rejects age > 99', () => {
    expect(PersonalDetailsSchema.safeParse({ ...valid, age: 100 }).success).toBe(false)
  })

  it('rejects invalid gender', () => {
    expect(PersonalDetailsSchema.safeParse({ ...valid, gender: 'other' }).success).toBe(false)
  })

  it('accepts optional phone when empty', () => {
    expect(PersonalDetailsSchema.safeParse({ ...valid, phone: '' }).success).toBe(true)
  })
})

describe('GeminiApiKeySchema', () => {
  it('accepts valid Gemini key format', () => {
    expect(GeminiApiKeySchema.safeParse({ api_key: 'AIzaSyAbCdEfGhIjKlMnOpQr' }).success).toBe(true)
  })

  it('rejects key not starting with AIza', () => {
    expect(GeminiApiKeySchema.safeParse({ api_key: 'sk-someotherkey123456' }).success).toBe(false)
  })

  it('rejects key shorter than 20 chars', () => {
    expect(GeminiApiKeySchema.safeParse({ api_key: 'AIzaShort' }).success).toBe(false)
  })
})

describe('CareerDetailsSchema', () => {
  const valid = {
    target_role: 'Software Engineer',
    career_status: 'graduated' as const,
    experience_level: 'fresher' as const,
    skills: ['JavaScript', 'React'],
    preferred_language: 'en-IN' as const,
    years_experience: 0,
  }

  it('accepts valid career details', () => {
    expect(CareerDetailsSchema.safeParse(valid).success).toBe(true)
  })

  it('rejects empty skills array', () => {
    expect(CareerDetailsSchema.safeParse({ ...valid, skills: [] }).success).toBe(false)
  })

  it('rejects invalid career_status', () => {
    expect(CareerDetailsSchema.safeParse({ ...valid, career_status: 'retired' }).success).toBe(false)
  })
})

describe('ResumeUploadSchema', () => {
  it('accepts valid PDF file under 5MB', () => {
    const file = new File(['%PDF-1.4\ncontent'], 'resume.pdf', { type: 'application/pdf' })
    const result = ResumeUploadSchema.safeParse({ file })
    expect(result.success).toBe(true)
  })

  it('rejects non-PDF files', () => {
    const file = new File(['text content'], 'resume.txt', { type: 'text/plain' })
    const result = ResumeUploadSchema.safeParse({ file })
    expect(result.success).toBe(false)
  })

  it('rejects PDF files over 5MB', () => {
    const content = new Uint8Array(5 * 1024 * 1024 + 1)
    const file = new File([content], 'huge.pdf', { type: 'application/pdf' })
    const result = ResumeUploadSchema.safeParse({ file })
    expect(result.success).toBe(false)
  })
})
