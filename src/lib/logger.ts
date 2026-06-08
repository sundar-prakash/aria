import 'server-only'

/**
 * Server-only logger using pino.
 * In test environments, all methods are noops.
 * Never log user PII (resume text, answers, personal data).
 */

type LogLevel = 'debug' | 'info' | 'warn' | 'error'
type LogContext = Record<string, unknown>

function isTest(): boolean {
  return process.env.NODE_ENV === 'test'
}

function log(level: LogLevel, message: string, context?: LogContext): void {
  if (isTest()) return

  const entry = {
    level,
    message,
    timestamp: new Date().toISOString(),
    ...context,
  }

  if (level === 'error') {
    process.stderr.write(JSON.stringify(entry) + '\n')
  } else {
    process.stdout.write(JSON.stringify(entry) + '\n')
  }
}

export const logger = {
  /** @param message - Log message @param context - Structured context (no PII) */
  debug: (message: string, context?: LogContext) => log('debug', message, context),
  /** @param message - Log message @param context - Structured context (no PII) */
  info: (message: string, context?: LogContext) => log('info', message, context),
  /** @param message - Log message @param context - Structured context (no PII) */
  warn: (message: string, context?: LogContext) => log('warn', message, context),
  /** @param message - Log message @param context - Structured context (no PII) */
  error: (message: string, context?: LogContext) => log('error', message, context),
}
