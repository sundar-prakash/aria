import { redirect } from 'next/navigation'
import { getServerUser, createSupabaseServerClient } from '@/lib/supabase/server'
import { ROUTES } from '@/constants/routes'
import CareerDetailsForm from '@/components/onboarding/CareerDetailsForm'

/**
 * Onboarding Step 2 Page — Server component.
 * Fetches the existing user profile details for career information and renders CareerDetailsForm.
 */
export default async function CareerDetailsPage(): Promise<React.JSX.Element> {
  const user = await getServerUser()
  if (!user) {
    redirect(ROUTES.LOGIN)
  }

  const supabase = await createSupabaseServerClient()
  const { data: profile } = await supabase
    .from('profiles')
    .select(
      'target_role, career_status, experience_level, college_name, college_year, graduation_year, current_company, years_experience, skills, preferred_language'
    )
    .eq('id', user.id)
    .single()

  return <CareerDetailsForm initialProfile={profile} />
}

