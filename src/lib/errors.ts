/**
 * Base class for all ARIA platform errors.
 * Provides a structured error with a machine-readable code.
 */
export class ARIAError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    options?: ErrorOptions,
  ) {
    super(message, options)
    this.name = 'ARIAError'
  }
}

/** Thrown when a Supabase or DB operation fails. */
export class DatabaseError extends ARIAError {
  constructor(message: string, options?: ErrorOptions) {
    super(message, 'DATABASE_ERROR', options)
    this.name = 'DatabaseError'
  }
}

/** Thrown when a Gemini API call fails or budget is exceeded. */
export class GeminiError extends ARIAError {
  constructor(message: string, options?: ErrorOptions) {
    super(message, 'GEMINI_ERROR', options)
    this.name = 'GeminiError'
  }
}

/** Thrown when session is missing, invalid, or expired. */
export class AuthError extends ARIAError {
  constructor(message: string, options?: ErrorOptions) {
    super(message, 'AUTH_ERROR', options)
    this.name = 'AuthError'
  }
}

/** Thrown when Zod or manual validation fails. */
export class ValidationError extends ARIAError {
  constructor(message: string, options?: ErrorOptions) {
    super(message, 'VALIDATION_ERROR', options)
    this.name = 'ValidationError'
  }
}

/** Thrown when a file upload violates rules (size, type, magic bytes). */
export class UploadError extends ARIAError {
  constructor(message: string, options?: ErrorOptions) {
    super(message, 'UPLOAD_ERROR', options)
    this.name = 'UploadError'
  }
}

/**
 * Maps an error to a standard JSON API response with appropriate HTTP status.
 *
 * @param error - Any thrown value
 * @param fallbackStatus - HTTP status if the error is not an ARIAError
 * @returns Response object with JSON body
 */
export function errorResponse(error: unknown, fallbackStatus = 500): Response {
  if (error instanceof ARIAError) {
    const status =
      error.code === 'AUTH_ERROR'
        ? 401
        : error.code === 'VALIDATION_ERROR'
          ? 400
          : error.code === 'UPLOAD_ERROR'
            ? 422
            : 500
    return Response.json({ error: error.message, code: error.code }, { status })
  }
  return Response.json({ error: 'Internal server error' }, { status: fallbackStatus })
}
