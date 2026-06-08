import { redirect } from 'next/navigation'
import { getServerUser, createSupabaseServerClient } from '@/lib/supabase/server'
import { ROUTES } from '@/constants/routes'
import ApiKeyForm from '@/components/onboarding/ApiKeyForm'

/**
 * Onboarding Step 3 Page — Server component.
 * Fetches existing Gemini Key settings and renders ApiKeyForm.
 */
export default async function GeminiKeyPage(): Promise<React.JSX.Element> {
  const user = await getServerUser()
  if (!user) {
    redirect(ROUTES.LOGIN)
  }

  const supabase = await createSupabaseServerClient()
  const { data: profile } = await supabase
    .from('profiles')
    .select('gemini_api_key')
    .eq('id', user.id)
    .single()

  return <ApiKeyForm initialProfile={profile} />
}

