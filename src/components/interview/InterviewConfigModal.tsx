'use client'

import React from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { InterviewConfigSchema, type InterviewConfigInput } from '@/lib/utils/validation'
import { cn } from '@/lib/utils/cn'
import Link from 'next/link'
import { ROUTES } from '@/constants/routes'

interface ResumeOption {
  id: string
  file_name: string
  created_at: string
}

interface InterviewConfigModalProps {
  isOpen: boolean
  onClose: () => void
  resumes: ResumeOption[]
  defaultTargetRole: string
  hasApiKey: boolean
}

type InterviewTypeVal = 'technical' | 'hr' | 'behavioral' | 'mixed' | 'system_design'
type DifficultyVal = 'intern' | 'fresher' | 'junior' | 'mid' | 'senior'

const TYPE_OPTIONS: { id: InterviewTypeVal; label: string }[] = [
  { id: 'technical', label: '💻 Technical' },
  { id: 'hr', label: '💬 HR / Screening' },
  { id: 'behavioral', label: '🤝 Behavioral' },
  { id: 'mixed', label: '🎭 Mixed loop' },
  { id: 'system_design', label: '🏗️ System Design' },
]

const DIFFICULTY_OPTIONS: { id: DifficultyVal; label: string }[] = [
  { id: 'intern', label: 'Intern' },
  { id: 'fresher', label: 'Fresher' },
  { id: 'junior', label: 'Junior' },
  { id: 'mid', label: 'Mid-Level' },
  { id: 'senior', label: 'Senior' },
]

/**
 * Configuration dialog for starting a custom mock interview.
 */
export function InterviewConfigModal({
  isOpen,
  onClose,
  resumes,
  defaultTargetRole,
  hasApiKey,
}: InterviewConfigModalProps): React.JSX.Element | null {
  const router = useRouter()

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<InterviewConfigInput>({
    resolver: zodResolver(InterviewConfigSchema),
    defaultValues: {
      target_role: defaultTargetRole || 'Software Engineer',
      interview_type: 'technical',
      difficulty: 'junior',
      total_questions: 5,
      resume_id: resumes[0]?.id || undefined,
    },
  })

  const selectedType = watch('interview_type')
  const selectedDifficulty = watch('difficulty')
  const selectedQuestions = watch('total_questions')

  async function onSubmit(data: InterviewConfigInput) {
    if (!hasApiKey && process.env.NEXT_PUBLIC_MOCK_SUPABASE !== 'true') {
      toast.error('Please configure your Gemini API Key in Settings first.')
      router.push(ROUTES.SETTINGS)
      return
    }

    try {
      const res = await fetch('/api/interviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Failed to initialize session')
      }

      const { interviewId } = (await res.json()) as { interviewId: string }
      toast.success('Interview initialized! Redirecting to setup...')
      router.push(ROUTES.INTERVIEW_SETUP(interviewId))
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'An error occurred.'
      toast.error(msg)
    }
  }

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-md animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className="glass-card w-full max-w-lg p-8 space-y-6 border border-white/10 shadow-2xl relative overflow-hidden max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors p-1"
          aria-label="Close dialog"
        >
          ✕
        </button>

        <div>
          <h2 id="modal-title" className="text-2xl font-bold text-foreground">
            Configure Simulator
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Customize your settings. ARIA adapts her style to match.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <label htmlFor="target_role" className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
              Target Job Title
            </label>
            <input
              id="target_role"
              type="text"
              className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
              placeholder="e.g. Senior Frontend Engineer"
              {...register('target_role')}
            />
            {errors.target_role && (
              <p className="mt-1 text-xs text-destructive">{errors.target_role.message}</p>
            )}
          </div>

          <div>
            <span className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
              Simulation Type
            </span>
            <div className="grid grid-cols-2 gap-2">
              {TYPE_OPTIONS.map((type) => (
                <button
                  key={type.id}
                  type="button"
                  onClick={() => setValue('interview_type', type.id)}
                  className={cn(
                    'px-4 py-2.5 rounded-xl border text-left text-xs font-medium transition-all duration-200',
                    selectedType === type.id
                      ? 'bg-primary/20 border-primary text-white shadow-inner shadow-primary/10'
                      : 'bg-white/5 border-white/5 hover:border-white/15 text-muted-foreground hover:text-foreground',
                  )}
                >
                  {type.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
              Difficulty / Level
            </span>
            <div className="flex flex-wrap gap-2">
              {DIFFICULTY_OPTIONS.map((diff) => (
                <button
                  key={diff.id}
                  type="button"
                  onClick={() => setValue('difficulty', diff.id)}
                  className={cn(
                    'px-3.5 py-1.5 rounded-lg border text-xs font-semibold transition-all',
                    selectedDifficulty === diff.id
                      ? 'bg-purple-600/30 border-purple-500 text-purple-200'
                      : 'bg-white/5 border-white/5 hover:border-white/10 text-muted-foreground hover:text-foreground',
                  )}
                >
                  {diff.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label htmlFor="total_questions" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Number of Questions
              </label>
              <span className="text-sm font-bold text-primary">{selectedQuestions} Questions</span>
            </div>
            <input
              id="total_questions"
              type="range"
              min="5"
              max="15"
              step="1"
              className="w-full accent-primary h-1.5 bg-white/10 rounded-lg cursor-pointer"
              {...register('total_questions', { valueAsNumber: true })}
            />
          </div>

          {resumes.length > 0 ? (
            <div>
              <label htmlFor="resume_id" className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                Contextual Resume
              </label>
              <select
                id="resume_id"
                className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                {...register('resume_id')}
              >
                {resumes.map((res) => (
                  <option key={res.id} value={res.id} className="bg-neutral-900 text-foreground">
                    {res.file_name}
                  </option>
                ))}
                <option value="" className="bg-neutral-900 text-foreground">
                  None (Generic Interview)
                </option>
              </select>
            </div>
          ) : (
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-300 space-y-1">
              <p className="font-semibold flex items-center gap-1">⚠️ No Resume Uploaded</p>
              <p className="text-amber-300/80">
                You haven&apos;t uploaded a resume yet. To practice interviews based on your real experience, upload your resume in the{' '}
                <Link href={ROUTES.RESUME} className="underline font-bold hover:text-amber-200" onClick={onClose}>
                  Resume Manager
                </Link>{' '}
                first.
              </p>
            </div>
          )}

          <div>
            <label htmlFor="job_description" className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
              Job Description (Optional)
            </label>
            <textarea
              id="job_description"
              className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all min-h-[80px] font-sans"
              placeholder="Paste the target job description or requirements to align ARIA's questions..."
              {...register('job_description')}
            />
            {errors.job_description && (
              <p className="mt-1 text-xs text-destructive">{errors.job_description.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 px-4 mt-2 rounded-xl font-semibold text-sm text-white bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-purple-500/20"
          >
            {isSubmitting ? 'Generating with ARIA…' : 'Generate Interview Session'}
          </button>
        </form>
      </div>
    </div>
  )
}
