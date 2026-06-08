'use client'

import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { cn } from '@/lib/utils/cn'
import { GeminiApiKeySchema, type GeminiApiKeyInput } from '@/lib/utils/validation'

interface GeminiApiKeyFormProps {
  initialHasKey: boolean
}

export function GeminiApiKeyForm({ initialHasKey }: GeminiApiKeyFormProps): React.JSX.Element {
  const [showKey, setShowKey] = useState(false)
  const [hasExistingKey, setHasExistingKey] = useState(initialHasKey)

  const {
    register: registerKey,
    handleSubmit: handleKeySubmit,
    reset: resetKey,
    formState: { errors: keyErrors, isSubmitting: isKeySubmitting },
  } = useForm<GeminiApiKeyInput>({
    resolver: zodResolver(GeminiApiKeySchema),
  })

  const onKeySubmit = async (data: GeminiApiKeyInput) => {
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

    toast.success('Gemini API key updated securely!')
    setHasExistingKey(true)
    resetKey()
  }

  return (
    <div
      id="tab-key-panel"
      role="tabpanel"
      aria-labelledby="tab-key"
      className="glass-card p-6 md:p-8 space-y-6 animate-fade-in"
    >
      <div>
        <h2 className="text-xl font-bold text-foreground">Gemini API Key</h2>
        <p className="text-sm text-muted-foreground mt-0.5">
          Configure your personal key. Decrypted strictly server-side for interviews.
        </p>
      </div>

      <div className="p-4 rounded-xl bg-primary/10 border border-primary/20 space-y-2">
        <p className="text-sm font-medium text-foreground">How to get your API key:</p>
        <ol className="text-sm text-muted-foreground space-y-1 list-decimal list-inside">
          <li>Go to <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Google AI Studio</a></li>
          <li>Click &quot;Create API key&quot;</li>
          <li>Copy and paste it below</li>
        </ol>
        <p className="text-xs text-muted-foreground mt-2">
          🔐 Encryption: Encrypted using AES-256-GCM. Never logs/saves raw key to logs or anywhere else.
        </p>
      </div>

      <form onSubmit={handleKeySubmit(onKeySubmit)} className="space-y-5" noValidate>
        <div>
          <label htmlFor="api-key" className="block text-sm font-medium text-foreground mb-1.5">
            Gemini API Key <span className="text-destructive">*</span>
          </label>
          <div className="relative">
            <input
              id="api-key"
              type={showKey ? 'text' : 'password'}
              autoComplete="off"
              spellCheck={false}
              className={cn(
                'w-full pr-12 px-4 py-3 rounded-xl bg-white/5 border text-foreground text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all',
                keyErrors.api_key ? 'border-destructive' : 'border-white/10'
              )}
              placeholder={hasExistingKey ? '••••••••••••••••••••••••••••••••' : 'AIza...'}
              {...registerKey('api_key')}
            />
            <button
              type="button"
              onClick={() => setShowKey(!showKey)}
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
          {keyErrors.api_key ? (
            <p className="mt-1.5 text-xs text-destructive">{keyErrors.api_key.message}</p>
          ) : (
            <p className="mt-1.5 text-xs text-muted-foreground">
              Key status: <span className={cn('font-semibold', hasExistingKey ? 'text-emerald-400' : 'text-amber-400')}>{hasExistingKey ? 'Active & Set ✅' : 'Missing ❌'}</span>
            </p>
          )}
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isKeySubmitting}
            className="px-6 py-3 rounded-xl font-semibold text-sm text-white bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 transition-all shadow-lg shadow-purple-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isKeySubmitting ? 'Validating API key…' : 'Update API Key'}
          </button>
        </div>
      </form>
    </div>
  )
}
