/**
 * Client-safe logger for use in Client Components and hooks.
 * In production, all methods are noops to prevent console pollution.
 * In development, wraps console methods for developer visibility.
 *
 * @example
 * import { clientLogger } from '@/lib/client-logger'
 * clientLogger.error('Camera access failed', err)
 */

type LogContext = Record<string, unknown>

const isDev = process.env.NODE_ENV === 'development'

function noop(): void {
  // Intentional noop for production
}

/** @internal Format a log message with optional context */
function formatMessage(message: string, context?: LogContext | unknown): string {
  if (!context) return `[ARIA] ${message}`
  return `[ARIA] ${message}`
}

export const clientLogger = {
  /** Debug-level log — only in development */
  debug: isDev
    ? (message: string, context?: LogContext | unknown) => {
         
        console.debug(formatMessage(message), context ?? '')
      }
    : noop,

  /** Info-level log — only in development */
  info: isDev
    ? (message: string, context?: LogContext | unknown) => {
         
        console.info(formatMessage(message), context ?? '')
      }
    : noop,

  /** Warning log — only in development */
  warn: isDev
    ? (message: string, context?: LogContext | unknown) => {
         
        console.warn(formatMessage(message), context ?? '')
      }
    : noop,

  /** Error log — only in development */
  error: isDev
    ? (message: string, context?: LogContext | unknown) => {
         
        console.error(formatMessage(message), context ?? '')
      }
    : noop,
}
