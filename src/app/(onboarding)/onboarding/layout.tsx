import { redirect } from 'next/navigation'
import { getServerUser } from '@/lib/supabase/server'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { ROUTES } from '@/constants/routes'

interface OnboardingLayoutProps {
  children: React.ReactNode
}

/**
 * Onboarding layout — SSR session check.
 * Redirects to login if not authenticated.
 * Redirects to dashboard if already onboarded.
 */
export default async function OnboardingLayout({ children }: OnboardingLayoutProps): Promise<React.JSX.Element> {
  const user = await getServerUser()

  if (!user) {
    redirect(ROUTES.LOGIN)
  }

  const supabase = await createSupabaseServerClient()
  const { data: profile } = await supabase
    .from('profiles')
    .select('is_onboarded')
    .eq('id', user.id)
    .single()

  if (profile?.is_onboarded) {
    redirect(ROUTES.DASHBOARD)
  }

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Background */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 80% 50% at 50% -10%, hsl(262 80% 15% / 0.4), transparent)',
        }}
      />

      {/* Header */}
      <header className="relative z-10 flex items-center justify-center py-6 px-4 border-b border-white/5">
        <span className="text-2xl font-bold gradient-text">ARIA</span>
      </header>

      {/* Content */}
      <main className="relative z-10 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-lg">{children}</div>
      </main>
    </div>
  )
}
