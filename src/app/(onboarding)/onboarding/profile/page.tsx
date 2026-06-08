import { redirect } from 'next/navigation'
import { getServerUser, createSupabaseServerClient } from '@/lib/supabase/server'
import { ROUTES } from '@/constants/routes'
import PersonalDetailsForm from '@/components/onboarding/PersonalDetailsForm'

/**
 * Onboarding Step 1 Page — Server-side fetching of profile to prevent layout shift
 * and ensure SSR friendliness.
 */
export default async function PersonalDetailsPage(): Promise<React.JSX.Element> {
  const user = await getServerUser()
  if (!user) {
    redirect(ROUTES.LOGIN)
  }

  const supabase = await createSupabaseServerClient()
  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, age, gender, phone, linkedin_url, github_url')
    .eq('id', user.id)
    .single()

  return <PersonalDetailsForm initialProfile={profile} />
}

