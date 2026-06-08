import type { Metadata } from 'next'
import Link from 'next/link'
import ForgotPasswordForm from '@/components/auth/ForgotPasswordForm'
import { ROUTES } from '@/constants/routes'

export const metadata: Metadata = {
  title: 'Forgot Password',
  robots: { index: false, follow: false },
}

export default function ForgotPasswordPage(): React.JSX.Element {
  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-16 relative overflow-hidden">
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse 60% 60% at 50% -10%, hsl(262 80% 20% / 0.5), transparent)',
        }}
      />
      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <Link href={ROUTES.HOME} className="inline-block" aria-label="ARIA home">
            <span className="text-3xl font-bold gradient-text">ARIA</span>
          </Link>
        </div>
        <div className="glass-card p-8">
          <ForgotPasswordForm />
        </div>
      </div>
    </main>
  )
}
