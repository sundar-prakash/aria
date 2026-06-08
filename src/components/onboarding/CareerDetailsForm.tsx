'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useForm, type Resolver } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { getSupabaseBrowserClient } from '@/lib/supabase/client'
import { useOnboardingStore } from '@/stores/onboarding.store'
import { CareerDetailsSchema, type CareerDetailsInput } from '@/lib/utils/validation'
import { cn } from '@/lib/utils/cn'
import { ROUTES } from '@/constants/routes'
import { StepIndicator } from './StepIndicator'
import { CareerSkillsSelector } from './CareerSkillsSelector'
import { CareerOnboardingFields } from './CareerOnboardingFields'

interface CareerDetailsFormProps {
  initialProfile: {
    target_role: string | null
    career_status: string | null
    experience_level: string | null
    college_name: string | null
    college_year: string | null
    graduation_year: number | null
    current_company: string | null
    years_experience: number | null
    skills: string[] | null
    preferred_language: string | null
  } | null
}

/**
 * Onboarding Step 2 — Career details form.
 */
export default function CareerDetailsForm({
  initialProfile,
}: CareerDetailsFormProps): React.JSX.Element {
  const router = useRouter()
  const store = useOnboardingStore()
  const [customSkill, setCustomSkill] = useState('')
  const [hasSynced, setHasSynced] = useState(false)

  // Initialize Zustand store on load if empty but db values exist
  useEffect(() => {
    if (initialProfile && !hasSynced) {
      setHasSynced(true)
      if (!store.target_role) {
        store.setCareerDetails({
          target_role: initialProfile.target_role ?? '',
          career_status: initialProfile.career_status ?? '',
          experience_level: initialProfile.experience_level ?? '',
          college_name: initialProfile.college_name ?? '',
          college_year: initialProfile.college_year ?? '',
          graduation_year: (initialProfile.graduation_year as unknown as '') ?? '',
          current_company: initialProfile.current_company ?? '',
          years_experience: initialProfile.years_experience ?? 0,
          skills: initialProfile.skills ?? [],
          preferred_language: initialProfile.preferred_language ?? 'en-US',
        })
      }
    }
  }, [initialProfile, hasSynced, store])

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CareerDetailsInput>({
    resolver: zodResolver(CareerDetailsSchema) as unknown as Resolver<CareerDetailsInput>,
    defaultValues: {
      target_role: store.target_role || initialProfile?.target_role || '',
      career_status: (store.career_status || initialProfile?.career_status || 'working') as unknown as CareerDetailsInput['career_status'],
      experience_level: (store.experience_level || initialProfile?.experience_level || 'junior') as unknown as CareerDetailsInput['experience_level'],
      college_name: store.college_name || initialProfile?.college_name || undefined,
      college_year: (store.college_year || initialProfile?.college_year || 'NA') as unknown as CareerDetailsInput['college_year'],
      graduation_year: store.graduation_year || initialProfile?.graduation_year || undefined,
      current_company: store.current_company || initialProfile?.current_company || undefined,
      years_experience: store.years_experience || initialProfile?.years_experience || 0,
      skills: store.skills || initialProfile?.skills || [],
      preferred_language: (store.preferred_language || initialProfile?.preferred_language || 'en-IN') as unknown as CareerDetailsInput['preferred_language'],
    },
  })

  const careerStatus = watch('career_status')
  const experienceLevel = watch('experience_level')
  const selectedSkills = watch('skills')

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

  const onSubmit = async (data: CareerDetailsInput) => {
    const supabase = getSupabaseBrowserClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      toast.error('Session expired. Please log in again.')
      router.push(ROUTES.LOGIN)
      return
    }

    store.setCareerDetails({
      target_role: data.target_role,
      career_status: data.career_status,
      experience_level: data.experience_level,
      college_name: data.college_name || '',
      college_year: data.college_year || '',
      graduation_year: (data.graduation_year as unknown as '') || '',
      current_company: data.current_company || '',
      years_experience: data.years_experience,
      skills: data.skills,
      preferred_language: data.preferred_language,
    })

    const { error } = await supabase
      .from('profiles')
      .update({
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
        onboarding_step: 2,
      })
      .eq('id', user.id)

    if (error) {
      toast.error('Failed to save career details. Please try again.')
      return
    }

    router.push(ROUTES.ONBOARDING_GEMINI)
  }

  return (
    <div>
      <StepIndicator currentStep={2} />

      <div className="glass-card p-8">
        <h1 className="text-2xl font-bold text-foreground mb-1">Career & skills</h1>
        <p className="text-sm text-muted-foreground mb-6">
          Provide your professional background so ARIA can structure relevant scenarios.
        </p>

        <form onSubmit={handleSubmit(onSubmit as unknown as () => void)} className="space-y-6" noValidate>
          <div>
            <label htmlFor="cd-target-role" className="block text-sm font-medium text-foreground mb-1.5">
              Target role / Job title <span aria-hidden="true" className="text-destructive">*</span>
            </label>
            <input
              id="cd-target-role"
              type="text"
              aria-required="true"
              aria-describedby={errors.target_role ? 'cd-role-error' : undefined}
              className={cn(
                'w-full px-4 py-3 rounded-xl bg-white/5 border text-foreground text-sm placeholder:text-muted-foreground',
                'focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all',
                errors.target_role ? 'border-destructive' : 'border-white/10',
              )}
              placeholder="e.g. Frontend Engineer, Product Manager"
              {...register('target_role')}
            />
            {errors.target_role && (
              <p id="cd-role-error" role="alert" className="mt-1.5 text-xs text-destructive">{errors.target_role.message}</p>
            )}
          </div>

          <div className="space-y-4">
            <div>
              <label htmlFor="cd-status" className="block text-sm font-medium text-foreground mb-1.5">
                Current career status <span aria-hidden="true" className="text-destructive">*</span>
              </label>
              <select
                id="cd-status"
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                {...register('career_status')}
              >
                <option value="studying">Student (Currently studying)</option>
                <option value="graduated">Recent Graduate (Looking for jobs)</option>
                <option value="working">Working Professional</option>
                <option value="career_switch">Career Switcher</option>
              </select>
            </div>

            <div>
              <label htmlFor="cd-level" className="block text-sm font-medium text-foreground mb-1.5">
                Target experience level <span aria-hidden="true" className="text-destructive">*</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {['intern', 'fresher', 'junior', 'mid', 'senior'].map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setValue('experience_level', lvl as unknown as CareerDetailsInput['experience_level'])}
                    className={cn(
                      'flex-1 min-w-[72px] sm:min-w-[80px] py-2.5 px-3 sm:py-3 sm:px-4 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer',
                      experienceLevel === lvl
                        ? 'bg-primary text-white'
                        : 'bg-white/5 text-muted-foreground hover:bg-white/10',
                    )}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <CareerOnboardingFields
            careerStatus={careerStatus}
            register={register}
            errors={errors}
          />

          <CareerSkillsSelector
            selectedSkills={selectedSkills}
            toggleSkill={toggleSkill}
            customSkill={customSkill}
            setCustomSkill={setCustomSkill}
            addCustomSkill={addCustomSkill}
            error={errors.skills?.message}
          />

          <div className="flex gap-4 pt-4 border-t border-white/5">
            <button
              type="button"
              onClick={() => router.push(ROUTES.ONBOARDING_PROFILE)}
              className="flex-1 py-3 px-4 rounded-xl font-semibold text-sm text-foreground bg-white/5 hover:bg-white/10 border border-white/10 transition-all active:scale-[0.98]"
            >
              Back
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 py-3 px-4 rounded-xl font-semibold text-sm text-white bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-purple-500/20 active:scale-[0.98]"
            >
              {isSubmitting ? 'Saving…' : 'Continue'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
