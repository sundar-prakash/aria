import type { Metadata } from 'next'
import Link from 'next/link'
import SignUpForm from '@/components/auth/SignUpForm'
import { ROUTES } from '@/constants/routes'

export const metadata: Metadata = {
  title: 'Create Account',
  description: 'Create your free ARIA account and start practising AI-powered interviews.',
  robots: { index: false, follow: false },
}

export default function SignUpPage(): React.JSX.Element {
  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-16 relative overflow-hidden">
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 60% 60% at 50% -10%, hsl(262 80% 20% / 0.5), transparent)',
        }}
      />

      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <Link href={ROUTES.HOME} className="inline-block" aria-label="ARIA home">
            <span className="text-3xl font-bold gradient-text">ARIA</span>
          </Link>
          <h1 className="mt-4 text-2xl font-bold text-foreground">Start your journey</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Free account — bring your own Gemini API key
          </p>
        </div>

        <div className="glass-card p-8">
          <SignUpForm />
        </div>

        <p className="text-center text-xs text-muted-foreground mt-6">
          By signing up, you agree to our{' '}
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
