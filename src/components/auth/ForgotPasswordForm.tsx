'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { getSupabaseBrowserClient } from '@/lib/supabase/client'
import { ForgotPasswordSchema, type ForgotPasswordInput } from '@/lib/utils/validation'
import { ROUTES } from '@/constants/routes'
import { cn } from '@/lib/utils/cn'

export default function ForgotPasswordForm(): React.JSX.Element {
  const [emailSent, setEmailSent] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordInput>({ resolver: zodResolver(ForgotPasswordSchema) })

  async function onSubmit(data: ForgotPasswordInput) {
    const supabase = getSupabaseBrowserClient()
    const { error } = await supabase.auth.resetPasswordForEmail(data.email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/dashboard/settings`,
    })

    if (error) {
      toast.error(error.message)
      return
    }

    setEmailSent(true)
  }

  if (emailSent) {
    return (
      <div className="text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mx-auto">
          <svg className="w-8 h-8 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
        </div>
        <h2 className="text-xl font-semibold text-foreground">Check your email</h2>
        <p className="text-sm text-muted-foreground">
          We sent a password reset link. Check your inbox and spam folder.
        </p>
        <Link href={ROUTES.LOGIN} className="block text-sm text-primary hover:text-primary/80 transition-colors">
          Back to sign in
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-foreground">Reset your password</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Enter your email and we&apos;ll send a reset link.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div>
          <label htmlFor="reset-email" className="block text-sm font-medium text-foreground mb-1.5">
            Email address
          </label>
          <input
            id="reset-email"
            type="email"
            autoComplete="email"
            aria-describedby={errors.email ? 'reset-email-error' : undefined}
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
            <p id="reset-email-error" role="alert" className="mt-1.5 text-xs text-destructive">
              {errors.email.message}
            </p>
          )}
        </div>

        <button
          id="reset-submit-btn"
          type="submit"
          disabled={isSubmitting}
          aria-label="Send password reset email"
          className={cn(
            'w-full py-3 px-4 rounded-xl font-semibold text-sm text-white',
            'bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500',
            'transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-purple-500/20',
          )}
        >
          {isSubmitting ? (
            <div className="flex items-center justify-center gap-2">
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" aria-hidden="true" />
              Sending…
            </div>
          ) : (
            'Send reset link'
          )}
        </button>
      </form>

      <Link href={ROUTES.LOGIN} className="block text-center text-sm text-muted-foreground hover:text-foreground transition-colors">
        ← Back to sign in
      </Link>
    </div>
  )
}
