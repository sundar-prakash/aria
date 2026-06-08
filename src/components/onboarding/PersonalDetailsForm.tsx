'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useForm, UseFormRegister, FieldErrors } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { getSupabaseBrowserClient } from '@/lib/supabase/client'
import { PersonalDetailsSchema, type PersonalDetailsInput } from '@/lib/utils/validation'
import { ROUTES } from '@/constants/routes'
import { cn } from '@/lib/utils/cn'
import { useOnboardingStore } from '@/stores/onboarding.store'
import { StepIndicator } from './StepIndicator'

const GENDER_OPTIONS = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'non_binary', label: 'Non-binary' },
  { value: 'prefer_not_to_say', label: 'Prefer not to say' },
] as const

interface PersonalDetailsFormProps {
  initialProfile: {
    full_name: string | null
    age: number | null
    gender: string | null
    phone: string | null
    linkedin_url: string | null
    github_url: string | null
  } | null
}

/**
 * Onboarding Step 1 — Personal details form.
 */
export default function PersonalDetailsForm({ initialProfile }: PersonalDetailsFormProps): React.JSX.Element {
  const router = useRouter()
  const {
    full_name,
    age,
    gender,
    phone,
    linkedin_url,
    github_url,
    setPersonalDetails,
  } = useOnboardingStore()

  useEffect(() => {
    if (initialProfile && !full_name) {
      setPersonalDetails({
        full_name: initialProfile.full_name ?? '',
        age: initialProfile.age ?? '',
        gender: initialProfile.gender ?? '',
        phone: initialProfile.phone ?? '',
        linkedin_url: initialProfile.linkedin_url ?? '',
        github_url: initialProfile.github_url ?? '',
      })
    }
  }, [initialProfile, full_name, setPersonalDetails])

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<PersonalDetailsInput>({
    resolver: zodResolver(PersonalDetailsSchema),
    defaultValues: {
      full_name: full_name || initialProfile?.full_name || undefined,
      age: age || initialProfile?.age || undefined,
      gender: (gender || initialProfile?.gender || undefined) as unknown as PersonalDetailsInput['gender'],
      phone: phone || initialProfile?.phone || undefined,
      linkedin_url: linkedin_url || initialProfile?.linkedin_url || undefined,
      github_url: github_url || initialProfile?.github_url || undefined,
    },
  })

  async function onSubmit(data: PersonalDetailsInput) {
    const supabase = getSupabaseBrowserClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      toast.error('Session expired. Please log in again.')
      router.push(ROUTES.LOGIN)
      return
    }

    setPersonalDetails({
      full_name: data.full_name,
      age: data.age,
      gender: data.gender,
      phone: data.phone || '',
      linkedin_url: data.linkedin_url || '',
      github_url: data.github_url || '',
    })

    const { error } = await supabase
      .from('profiles')
      .update({
        full_name: data.full_name,
        age: data.age,
        gender: data.gender,
        phone: data.phone || null,
        linkedin_url: data.linkedin_url || null,
        github_url: data.github_url || null,
        onboarding_step: 1,
      })
      .eq('id', user.id)

    if (error) {
      toast.error('Failed to save profile. Please try again.')
      return
    }

    router.push(ROUTES.ONBOARDING_CAREER)
  }

  return (
    <div>
      <StepIndicator currentStep={1} />

      <div className="glass-card p-8">
        <h1 className="text-2xl font-bold text-foreground mb-1">Personal Details</h1>
        <p className="text-sm text-muted-foreground mb-6">
          Tell us a bit about yourself so ARIA can personalize your experience.
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
          {/* Full name */}
          <div>
            <label htmlFor="pd-fullname" className="block text-sm font-medium text-foreground mb-1.5">
              Full name <span aria-hidden="true" className="text-destructive">*</span>
            </label>
            <input
              id="pd-fullname"
              type="text"
              autoComplete="name"
              aria-required="true"
              aria-describedby={errors.full_name ? 'pd-fullname-error' : undefined}
              className={cn(
                'w-full px-4 py-3 rounded-xl bg-white/5 border text-foreground text-sm placeholder:text-muted-foreground',
                'focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200',
                errors.full_name ? 'border-destructive' : 'border-white/10',
              )}
              placeholder="Ravi Kumar"
              {...register('full_name')}
            />
            {errors.full_name && (
              <p id="pd-fullname-error" role="alert" className="mt-1.5 text-xs text-destructive">
                {errors.full_name.message}
              </p>
            )}
          </div>

          {/* Age */}
          <div>
            <label htmlFor="pd-age" className="block text-sm font-medium text-foreground mb-1.5">
              Age <span aria-hidden="true" className="text-destructive">*</span>
            </label>
            <input
              id="pd-age"
              type="number"
              min={16}
              max={99}
              aria-required="true"
              aria-describedby={errors.age ? 'pd-age-error' : undefined}
              className={cn(
                'w-full px-4 py-3 rounded-xl bg-white/5 border text-foreground text-sm placeholder:text-muted-foreground',
                'focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200',
                errors.age ? 'border-destructive' : 'border-white/10',
              )}
              placeholder="22"
              {...register('age', { valueAsNumber: true })}
            />
            {errors.age && (
              <p id="pd-age-error" role="alert" className="mt-1.5 text-xs text-destructive">
                {errors.age.message}
              </p>
            )}
          </div>

          {/* Gender */}
          <GenderRadioFields register={register} errors={errors} />

          {/* Phone (optional) */}
          <div>
            <label htmlFor="pd-phone" className="block text-sm font-medium text-foreground mb-1.5">
              Phone <span className="text-muted-foreground text-xs">(optional)</span>
            </label>
            <input
              id="pd-phone"
              type="tel"
              autoComplete="tel"
              className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
              placeholder="+91 98765 43210"
              {...register('phone')}
            />
          </div>

          {/* LinkedIn (optional) */}
          <div>
            <label htmlFor="pd-linkedin" className="block text-sm font-medium text-foreground mb-1.5">
              LinkedIn URL <span className="text-muted-foreground text-xs">(optional)</span>
            </label>
            <input
              id="pd-linkedin"
              type="url"
              className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
              placeholder="https://linkedin.com/in/yourname"
              {...register('linkedin_url')}
            />
          </div>

          {/* GitHub (optional) */}
          <div>
            <label htmlFor="pd-github" className="block text-sm font-medium text-foreground mb-1.5">
              GitHub URL <span className="text-muted-foreground text-xs">(optional)</span>
            </label>
            <input
              id="pd-github"
              type="url"
              className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
              placeholder="https://github.com/yourname"
              {...register('github_url')}
            />
          </div>

          <button
            id="pd-submit-btn"
            type="submit"
            disabled={isSubmitting}
            aria-label="Continue to career details"
            className="w-full py-3 px-4 rounded-xl font-semibold text-sm text-white bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-purple-500/20"
          >
            {isSubmitting ? (
              <div className="flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" aria-hidden="true" />
                Saving…
              </div>
            ) : (
              'Continue →'
            )}
          </button>
        </form>
      </div>
    </div>
  )
}

interface GenderRadioFieldsProps {
  register: UseFormRegister<PersonalDetailsInput>
  errors: FieldErrors<PersonalDetailsInput>
}

function GenderRadioFields({ register, errors }: GenderRadioFieldsProps): React.JSX.Element {
  return (
    <div>
      <fieldset>
        <legend className="block text-sm font-medium text-foreground mb-2">
          Gender <span aria-hidden="true" className="text-destructive">*</span>
        </legend>
        <div className="grid grid-cols-2 gap-2">
          {GENDER_OPTIONS.map((opt) => (
            <label
              key={opt.value}
              htmlFor={`pd-gender-${opt.value}`}
              className="flex items-center gap-2 p-3 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 cursor-pointer transition-all has-[input:checked]:border-primary has-[input:checked]:bg-primary/10"
            >
              <input
                id={`pd-gender-${opt.value}`}
                type="radio"
                value={opt.value}
                className="sr-only"
                {...register('gender')}
              />
              <div className="w-4 h-4 rounded-full border border-white/30 flex items-center justify-center flex-shrink-0">
                <div className="w-2 h-2 rounded-full bg-primary opacity-0 peer-checked:opacity-100" />
              </div>
              <span className="text-sm text-foreground">{opt.label}</span>
            </label>
          ))}
        </div>
        {errors.gender && (
          <p role="alert" className="mt-1.5 text-xs text-destructive">{errors.gender.message}</p>
        )}
      </fieldset>
    </div>
  )
}
