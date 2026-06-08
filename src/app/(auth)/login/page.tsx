import type { Metadata } from 'next'
import Link from 'next/link'
import LoginForm from '@/components/auth/LoginForm'
import { ROUTES } from '@/constants/routes'

export const metadata: Metadata = {
  title: 'Sign In',
  description: 'Sign in to your ARIA account to continue practising interviews.',
  robots: { index: false, follow: false },
}

/**
 * Login page — SSR. Redirect logic is handled by middleware.
 */
export default function LoginPage(): React.JSX.Element {
  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-16 relative overflow-hidden">
      {/* Background glow */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 60% 60% at 50% -10%, hsl(262 80% 20% / 0.5), transparent)',
        }}
      />

      <div className="w-full max-w-md relative z-10">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href={ROUTES.HOME} className="inline-block" aria-label="ARIA home">
            <span className="text-3xl font-bold gradient-text">ARIA</span>
          </Link>
          <h1 className="mt-4 text-2xl font-bold text-foreground">Welcome back</h1>
          <p className="mt-2 text-sm text-muted-foreground">Sign in to continue your interview practice</p>
        </div>

        {/* Card */}
        <div className="glass-card p-8">
          <LoginForm />
        </div>

        <p className="text-center text-xs text-muted-foreground mt-6">
          By signing in, you agree to our{' '}
          <Link href="/privacy" className="underline underline-offset-2 hover:text-foreground transition-colors">
            Privacy Policy
          </Link>{' '}
          and{' '}
          <Link href="/terms" className="underline underline-offset-2 hover:text-foreground transition-colors">
            Terms of Service
          </Link>
        </p>
      </div>
    </main>
  )
}
