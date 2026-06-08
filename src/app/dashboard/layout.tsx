import { redirect } from 'next/navigation'
import { getServerUser } from '@/lib/supabase/server'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { ROUTES } from '@/constants/routes'
import Link from 'next/link'

/**
 * Dashboard layout — SSR auth guard.
 * Redirects to login if not authenticated.
 * Redirects to onboarding if not yet onboarded.
 */
export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}): Promise<React.JSX.Element> {
  const user = await getServerUser()
  if (!user) redirect(ROUTES.LOGIN)

  const supabase = await createSupabaseServerClient()
  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, is_onboarded, onboarding_step')
    .eq('id', user.id)
    .single()

  if (!profile?.is_onboarded) {
    const step = profile?.onboarding_step ?? 0
    if (step === 0) redirect(ROUTES.ONBOARDING_PROFILE)
    if (step === 1) redirect(ROUTES.ONBOARDING_CAREER)
    if (step === 2) redirect(ROUTES.ONBOARDING_GEMINI)
    redirect(ROUTES.ONBOARDING_PROFILE)
  }

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside
        className="w-64 flex-shrink-0 border-r border-white/5 bg-white/[0.02] flex flex-col"
        aria-label="Dashboard navigation"
      >
        {/* Logo */}
        <div className="p-6 border-b border-white/5">
          <Link href={ROUTES.DASHBOARD} aria-label="ARIA dashboard home">
            <span className="text-2xl font-bold gradient-text">ARIA</span>
          </Link>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-4 space-y-1" aria-label="Main navigation">
          {[
            { href: ROUTES.DASHBOARD, label: 'Dashboard', icon: '📊' },
            { href: ROUTES.INTERVIEWS, label: 'Interviews', icon: '🎙️' },
            { href: ROUTES.QUESTIONS, label: 'Question Bank', icon: '❓' },
            { href: ROUTES.ANALYTICS, label: 'Analytics', icon: '📈' },
            { href: ROUTES.RESUME, label: 'Resume', icon: '📄' },
            { href: '/dashboard/team', label: 'Team Portal', icon: '👥' },
            { href: '/dashboard/billing', label: 'Billing', icon: '💳' },
            { href: ROUTES.SETTINGS, label: 'Settings', icon: '⚙️' },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-muted-foreground hover:text-foreground hover:bg-white/5 transition-all text-sm font-medium group"
            >
              <span aria-hidden="true">{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>

        {/* User info */}
        <div className="p-4 border-t border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-primary/30 flex items-center justify-center text-xs font-bold text-primary">
              {profile?.full_name?.charAt(0)?.toUpperCase() ?? 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">{profile?.full_name ?? 'User'}</p>
              <p className="text-xs text-muted-foreground truncate">{user.email}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  )
}
