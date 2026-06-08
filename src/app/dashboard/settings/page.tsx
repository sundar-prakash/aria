import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getServerUser } from '@/lib/supabase/server'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { ROUTES } from '@/constants/routes'
import { getUserProfile } from '@/lib/supabase/queries/profiles'
import type { GenderOption, CareerStatus, ExperienceLevel, CollegeYear, PreferredLanguage, UserProfile } from '@/types/user'
import SettingsClient from '@/components/dashboard/SettingsClient'

export const metadata: Metadata = {
  title: 'Settings',
  robots: { index: false, follow: false },
}

/**
 * Settings Page — SSR fetches user profile settings.
 */
export default async function SettingsPage(): Promise<React.JSX.Element> {
  const user = await getServerUser()
  if (!user) {
    redirect(ROUTES.LOGIN)
  }

  const supabase = await createSupabaseServerClient()
  const profile = await getUserProfile(supabase, user.id)

  if (!profile) {
    redirect(ROUTES.ONBOARDING_PROFILE)
  }

  // Map looser database types to strict domain union types
  const strictProfile: UserProfile = {
    id: profile.id,
    full_name: profile.full_name,
    age: profile.age,
    gender: (profile.gender ?? null) as GenderOption | null,
    phone: profile.phone,
    linkedin_url: profile.linkedin_url,
    github_url: profile.github_url,
    target_role: profile.target_role,
    career_status: (profile.career_status ?? null) as CareerStatus | null,
    experience_level: (profile.experience_level ?? null) as ExperienceLevel | null,
    college_name: profile.college_name,
    college_year: (profile.college_year ?? null) as CollegeYear | null,
    graduation_year: profile.graduation_year,
    current_company: profile.current_company,
    years_experience: profile.years_experience ?? 0,
    skills: profile.skills ?? [],
    preferred_language: (profile.preferred_language ?? 'en-IN') as PreferredLanguage,
    gemini_api_key: profile.gemini_api_key,
    onboarding_step: profile.onboarding_step ?? 1,
    is_onboarded: profile.is_onboarded ?? false,
    created_at: profile.created_at ?? '',
    updated_at: profile.updated_at ?? '',
  }

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Account Settings</h1>
        <p className="text-muted-foreground mt-1">
          Manage your personal details, career fields, and Gemini AI credentials.
        </p>
      </div>

      <SettingsClient initialProfile={strictProfile} />
    </div>
  )
}
