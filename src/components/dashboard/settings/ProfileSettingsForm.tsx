'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useForm, type Resolver } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { z } from 'zod'
import { getSupabaseBrowserClient } from '@/lib/supabase/client'
import { ROUTES } from '@/constants/routes'
import { cn } from '@/lib/utils/cn'
import { PersonalDetailsSchema, CareerDetailsSchema } from '@/lib/utils/validation'
import { CareerSkillsSelector } from '@/components/onboarding/CareerSkillsSelector'
import { CareerOnboardingFields } from '@/components/onboarding/CareerOnboardingFields'
import { PersonalDetailsFields } from './PersonalDetailsFields'
import type { UserProfile } from '@/types/user'

const SettingsProfileSchema = PersonalDetailsSchema.merge(CareerDetailsSchema)
type SettingsProfileInput = z.infer<typeof SettingsProfileSchema>



interface ProfileSettingsFormProps {
  initialProfile: UserProfile
}

export function ProfileSettingsForm({ initialProfile }: ProfileSettingsFormProps): React.JSX.Element {
  const router = useRouter()
  const [customSkill, setCustomSkill] = useState('')

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<SettingsProfileInput>({
    resolver: zodResolver(SettingsProfileSchema) as unknown as Resolver<SettingsProfileInput>,
    defaultValues: {
      full_name: initialProfile.full_name ?? '',
      age: initialProfile.age ?? undefined,
      gender: (initialProfile.gender ?? undefined) as unknown as SettingsProfileInput['gender'],
      phone: initialProfile.phone ?? '',
      linkedin_url: initialProfile.linkedin_url ?? '',
      github_url: initialProfile.github_url ?? '',
      target_role: initialProfile.target_role ?? '',
      career_status: (initialProfile.career_status ?? 'working') as unknown as SettingsProfileInput['career_status'],
      experience_level: (initialProfile.experience_level ?? 'junior') as unknown as SettingsProfileInput['experience_level'],
      college_name: initialProfile.college_name ?? undefined,
      college_year: (initialProfile.college_year ?? 'NA') as unknown as SettingsProfileInput['college_year'],
      graduation_year: initialProfile.graduation_year ?? undefined,
      current_company: initialProfile.current_company ?? undefined,
      years_experience: initialProfile.years_experience ?? 0,
      skills: initialProfile.skills ?? [],
      preferred_language: (initialProfile.preferred_language ?? 'en-IN') as unknown as SettingsProfileInput['preferred_language'],
    },
  })

  const careerStatus = watch('career_status')
  const experienceLevel = watch('experience_level')
  const selectedSkills = watch('skills') || []

  useEffect(() => {
    if (careerStatus === 'studying' || careerStatus === 'graduated') {
      setValue('years_experience', 0)
    }
  }, [careerStatus, setValue])

  const toggleSkill = (skill: string) => {
    const next = selectedSkills.includes(skill)
      ? selectedSkills.filter((s) => s !== skill)
      : [...selectedSkills, skill]
    setValue('skills', next, { shouldValidate: true })
  }

  const addCustomSkill = () => {
    const trimmed = customSkill.trim()
    if (trimmed && !selectedSkills.includes(trimmed)) {
      setValue('skills', [...selectedSkills, trimmed], { shouldValidate: true })
      setCustomSkill('')
    }
  }

  const onProfileSubmit = async (data: SettingsProfileInput) => {
    const supabase = getSupabaseBrowserClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      toast.error('Session expired. Please log in again.')
      router.push(ROUTES.LOGIN)
      return
    }

    const { error } = await supabase
      .from('profiles')
      .update({
        full_name: data.full_name,
        age: data.age,
        gender: data.gender,
        phone: data.phone || null,
        linkedin_url: data.linkedin_url || null,
        github_url: data.github_url || null,
        target_role: data.target_role,
        career_status: data.career_status,
        experience_level: data.experience_level,
        college_name: data.college_name || null,
        college_year: data.college_year || null,
        graduation_year: data.graduation_year || null,
        current_company: data.current_company || null,
        years_experience: data.years_experience,
        skills: data.skills,
        preferred_language: data.preferred_language,
        updated_at: new Date().toISOString(),
      })
      .eq('id', user.id)

    if (error) {
      toast.error('Failed to update profile settings.')
      return
    }

    toast.success('Profile settings saved successfully!')
    router.refresh()
  }

  return (
    <div
      id="tab-profile-panel"
      role="tabpanel"
      aria-labelledby="tab-profile"
      className="glass-card p-6 md:p-8 space-y-6 animate-fade-in"
    >
      <div>
        <h2 className="text-xl font-bold text-foreground">Profile Settings</h2>
        <p className="text-sm text-muted-foreground mt-0.5">
          Keep your details updated so ARIA can personalize your interview experience.
        </p>
      </div>

      <form onSubmit={handleSubmit(onProfileSubmit)} className="space-y-6" noValidate>
        <PersonalDetailsFields
          register={register}
          setValue={setValue}
          errors={errors}
          experienceLevel={experienceLevel}
        />

        <div className="border-t border-white/5 pt-6 space-y-6">
          {/* Conditional fields based on status */}
          <CareerOnboardingFields
            careerStatus={careerStatus}
            register={register as unknown as React.ComponentProps<typeof CareerOnboardingFields>['register']}
            errors={errors as unknown as React.ComponentProps<typeof CareerOnboardingFields>['errors']}
          />

          {/* Skills selector */}
          <CareerSkillsSelector
            selectedSkills={selectedSkills}
            toggleSkill={toggleSkill}
            customSkill={customSkill}
            setCustomSkill={setCustomSkill}
            addCustomSkill={addCustomSkill}
            error={errors.skills?.message}
          />
        </div>

        <div className="flex justify-end pt-4 border-t border-white/5">
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-3 rounded-xl font-semibold text-sm text-white bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 transition-all shadow-lg shadow-purple-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? 'Saving changes…' : 'Save Settings'}
          </button>
        </div>
      </form>
    </div>
  )
}
