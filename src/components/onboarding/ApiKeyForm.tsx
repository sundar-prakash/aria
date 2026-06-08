'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { getSupabaseBrowserClient } from '@/lib/supabase/client'
import { GeminiApiKeySchema, type GeminiApiKeyInput } from '@/lib/utils/validation'
import { ROUTES } from '@/constants/routes'
import { cn } from '@/lib/utils/cn'
import { StepIndicator } from './StepIndicator'

interface ApiKeyFormProps {
  initialProfile: {
    gemini_api_key: string | null
  } | null
}

/**
 * Onboarding Step 3 — ApiKeyForm.
 */
export default function ApiKeyForm({ initialProfile }: ApiKeyFormProps): React.JSX.Element {
  const router = useRouter()
  const [showKey, setShowKey] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<GeminiApiKeyInput>({ resolver: zodResolver(GeminiApiKeySchema) })

  async function onSubmit(data: GeminiApiKeyInput) {
    const res = await fetch('/api/profile/gemini-key', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ api_key: data.api_key }),
    })

    if (!res.ok) {
      const { error } = await res.json().catch(() => ({ error: 'Unknown error' }))
      toast.error(error ?? 'Failed to save API key.')
      return
    }

    toast.success('API key saved securely!')
    router.push(ROUTES.DASHBOARD)
  }

  async function handleSkip() {
    const supabase = getSupabaseBrowserClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      await supabase
        .from('profiles')
        .update({ is_onboarded: true, onboarding_step: 3 })
        .eq('id', user.id)
    }
    router.push(ROUTES.DASHBOARD)
  }

  const hasExistingKey = !!initialProfile?.gemini_api_key

  return (
    <div>
      <StepIndicator currentStep={3} />

      <div className="glass-card p-8 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground mb-1">Gemini API Key</h1>
          <p className="text-sm text-muted-foreground">
            {hasExistingKey
              ? 'You have already configured a Gemini API key. Enter a new one to replace it.'
              : 'ARIA uses your personal Gemini key — you control costs and privacy.'}
          </p>
        </div>

        {/* Instructions */}
        <div className="p-4 rounded-xl bg-primary/10 border border-primary/20 space-y-2">
          <p className="text-sm font-medium text-foreground">How to get your API key:</p>
          <ol className="text-sm text-muted-foreground space-y-1 list-decimal list-inside">
            <li>Go to <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Google AI Studio</a></li>
            <li>Click &quot;Create API key&quot;</li>
            <li>Copy and paste it below</li>
          </ol>
          <p className="text-xs text-muted-foreground mt-2">
            🔐 Your key is encrypted with AES-256-GCM before storage. We never see or share it.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
          <div>
            <label htmlFor="gemini-key-input" className="block text-sm font-medium text-foreground mb-1.5">
              Gemini API Key <span className="text-destructive" aria-hidden="true">*</span>
            </label>
            <div className="relative">
              <input
                id="gemini-key-input"
                type={showKey ? 'text' : 'password'}
                autoComplete="off"
                spellCheck={false}
                aria-describedby={errors.api_key ? 'gemini-key-error' : 'gemini-key-hint'}
                aria-invalid={!!errors.api_key}
                className={cn(
                  'w-full pr-12 px-4 py-3 rounded-xl bg-white/5 border text-foreground text-sm font-mono',
                  'placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200',
                  errors.api_key ? 'border-destructive' : 'border-white/10',
                )}
                placeholder={hasExistingKey ? '••••••••••••••••••••••••••••••••' : 'AIza...'}
                {...register('api_key')}
              />
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                aria-label={showKey ? 'Hide API key' : 'Show API key'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              >
                {showKey ? (
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                )}
              </button>
            </div>
            {errors.api_key ? (
              <p id="gemini-key-error" role="alert" className="mt-1.5 text-xs text-destructive">
                {errors.api_key.message}
              </p>
            ) : (
              <p id="gemini-key-hint" className="mt-1.5 text-xs text-muted-foreground">
                Key must start with &quot;AIza&quot; — from Google AI Studio
              </p>
            )}
          </div>

          <button
            id="gemini-key-submit-btn"
            type="submit"
            disabled={isSubmitting}
            aria-label="Save API key and continue to dashboard"
            className="w-full py-3 px-4 rounded-xl font-semibold text-sm text-white bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-purple-500/20"
          >
            {isSubmitting ? (
              <div className="flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" aria-hidden="true" />
                Validating & saving…
              </div>
            ) : 'Save & Go to Dashboard →'}
          </button>

          <button
            id="gemini-key-skip-btn"
            type="button"
            onClick={handleSkip}
            className="w-full py-2.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            Skip for now (add key from Settings later)
          </button>
        </form>
      </div>
    </div>
  )
}
