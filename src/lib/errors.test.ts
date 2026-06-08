import { describe, it, expect } from 'vitest'
import {
  ARIAError,
  DatabaseError,
  GeminiError,
  AuthError,
  ValidationError,
  UploadError,
  errorResponse,
} from './errors'

describe('ARIAError', () => {
  it('sets name and code correctly', () => {
    const err = new ARIAError('test message', 'TEST_CODE')
    expect(err.name).toBe('ARIAError')
    expect(err.code).toBe('TEST_CODE')
    expect(err.message).toBe('test message')
    expect(err).toBeInstanceOf(Error)
  })
})

describe('DatabaseError', () => {
  it('has DATABASE_ERROR code', () => {
    const err = new DatabaseError('DB failed')
    expect(err.code).toBe('DATABASE_ERROR')
    expect(err.name).toBe('DatabaseError')
  })

  it('is instance of ARIAError', () => {
    expect(new DatabaseError('x')).toBeInstanceOf(ARIAError)
  })
})

describe('GeminiError', () => {
  it('has GEMINI_ERROR code', () => {
    expect(new GeminiError('x').code).toBe('GEMINI_ERROR')
  })
})

describe('AuthError', () => {
  it('has AUTH_ERROR code', () => {
    expect(new AuthError('x').code).toBe('AUTH_ERROR')
  })
})

describe('ValidationError', () => {
  it('has VALIDATION_ERROR code', () => {
    expect(new ValidationError('x').code).toBe('VALIDATION_ERROR')
  })
})

describe('UploadError', () => {
  it('has UPLOAD_ERROR code', () => {
    expect(new UploadError('x').code).toBe('UPLOAD_ERROR')
  })
})

describe('errorResponse', () => {
  it('returns 401 for AuthError', async () => {
    const res = errorResponse(new AuthError('Unauthorized'))
    expect(res.status).toBe(401)
    const body = await res.json()
    expect(body.code).toBe('AUTH_ERROR')
  })

  it('returns 400 for ValidationError', async () => {
    const res = errorResponse(new ValidationError('Invalid'))
    expect(res.status).toBe(400)
  })

  it('returns 422 for UploadError', async () => {
    const res = errorResponse(new UploadError('Bad file'))
    expect(res.status).toBe(422)
  })

  it('returns 500 for DatabaseError', async () => {
    const res = errorResponse(new DatabaseError('DB error'))
    expect(res.status).toBe(500)
  })

  it('returns fallback status for unknown errors', async () => {
    const res = errorResponse(new Error('unknown'), 503)
    expect(res.status).toBe(503)
    const body = await res.json()
    expect(body.error).toBe('Internal server error')
  })

  it('returns 500 by default for unknown errors', async () => {
    const res = errorResponse('not an error object')
    expect(res.status).toBe(500)
  })
})
