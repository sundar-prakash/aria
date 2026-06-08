'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { getSupabaseBrowserClient } from '@/lib/supabase/client'
import { SignUpSchema, type SignUpInput } from '@/lib/utils/validation'
import { ROUTES } from '@/constants/routes'
import { cn } from '@/lib/utils/cn'

/**
 * Sign up form component with email/password registration.
 */
export default function SignUpForm(): React.JSX.Element {
  const router = useRouter()
  const [showVerification, setShowVerification] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignUpInput>({ resolver: zodResolver(SignUpSchema) })

  async function onSubmit(data: SignUpInput) {
    const supabase = getSupabaseBrowserClient()
    const { error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: { full_name: data.full_name },
        emailRedirectTo: `${window.location.origin}/auth/callback?next=/onboarding/profile`,
      },
    })

    if (error) {
      toast.error(error.message)
      return
    }

    setShowVerification(true)
  }

  if (showVerification) {
    return (
      <div className="text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mx-auto">
          <svg className="w-8 h-8 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
        </div>
        <h2 className="text-xl font-semibold text-foreground">Check your email</h2>
        <p className="text-sm text-muted-foreground">
          We sent a verification link to your email. Click it to activate your account and begin onboarding.
        </p>
        <button
          onClick={() => router.push(ROUTES.LOGIN)}
          className="text-sm text-primary hover:text-primary/80 transition-colors"
        >
          Back to sign in
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div>
          <label htmlFor="signup-name" className="block text-sm font-medium text-foreground mb-1.5">
            Full name
          </label>
          <input
            id="signup-name"
            type="text"
            autoComplete="name"
            aria-describedby={errors.full_name ? 'signup-name-error' : undefined}
            aria-invalid={!!errors.full_name}
            className={cn(
              'w-full px-4 py-3 rounded-xl bg-white/5 border text-foreground text-sm',
              'placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200',
              errors.full_name ? 'border-destructive' : 'border-white/10',
            )}
            placeholder="Ravi Kumar"
            {...register('full_name')}
          />
          {errors.full_name && (
            <p id="signup-name-error" role="alert" className="mt-1.5 text-xs text-destructive">
              {errors.full_name.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="signup-email" className="block text-sm font-medium text-foreground mb-1.5">
            Email address
          </label>
          <input
            id="signup-email"
            type="email"
            autoComplete="email"
            aria-describedby={errors.email ? 'signup-email-error' : undefined}
            aria-invalid={!!errors.email}
            className={cn(
              'w-full px-4 py-3 rounded-xl bg-white/5 border text-foreground text-sm',
              'placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200',
              errors.email ? 'border-destructive' : 'border-white/10',
            )}
            placeholder="you@example.com"
            {...register('email')}
          />
          {errors.email && (
            <p id="signup-email-error" role="alert" className="mt-1.5 text-xs text-destructive">
              {errors.email.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="signup-password" className="block text-sm font-medium text-foreground mb-1.5">
            Password
          </label>
          <input
            id="signup-password"
            type="password"
            autoComplete="new-password"
            aria-describedby="signup-password-hint"
            aria-invalid={!!errors.password}
            className={cn(
              'w-full px-4 py-3 rounded-xl bg-white/5 border text-foreground text-sm',
              'placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200',
              errors.password ? 'border-destructive' : 'border-white/10',
            )}
            placeholder="Min. 8 chars, 1 uppercase, 1 number"
            {...register('password')}
          />
          {errors.password ? (
            <p id="signup-password-hint" role="alert" className="mt-1.5 text-xs text-destructive">
              {errors.password.message}
            </p>
          ) : (
            <p id="signup-password-hint" className="mt-1.5 text-xs text-muted-foreground">
              At least 8 characters with uppercase and a number
            </p>
          )}
        </div>

        <button
          id="signup-submit-btn"
          type="submit"
          disabled={isSubmitting}
          aria-label="Create ARIA account"
          className={cn(
            'w-full py-3 px-4 rounded-xl font-semibold text-sm text-white',
            'bg-gradient-to-r from-violet-600 to-purple-600',
            'hover:from-violet-500 hover:to-purple-500',
            'transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed',
            'shadow-lg shadow-purple-500/20',
          )}
        >
          {isSubmitting ? (
            <div className="flex items-center justify-center gap-2">
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" aria-hidden="true" />
              Creating account…
            </div>
          ) : (
            'Create free account'
          )}
        </button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link href={ROUTES.LOGIN} className="text-primary hover:text-primary/80 font-medium transition-colors">
          Sign in
        </Link>
      </p>
    </div>
  )
}
