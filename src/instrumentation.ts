/**
 * Next.js instrumentation file — runs once when the server starts.
 * Used for OpenTelemetry, monitoring initialization, and startup diagnostics.
 *
 * @see https://nextjs.org/docs/app/building-your-application/optimizing/instrumentation
 */
export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    // Server-side instrumentation
    // Future: Initialize OpenTelemetry, Sentry, or custom monitoring here
  }

  if (process.env.NEXT_RUNTIME === 'edge') {
    // Edge runtime instrumentation (if applicable)
  }
}
