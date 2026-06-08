'use client'

import React from 'react'
import type { UseFormRegister, FieldErrors } from 'react-hook-form'
import type { CareerDetailsInput } from '@/lib/utils/validation'

interface CareerOnboardingFieldsProps {
  careerStatus: string
  register: UseFormRegister<CareerDetailsInput>
  errors: FieldErrors<CareerDetailsInput>
}

/**
 * Conditional input fields rendered based on whether the user is
 * studying, graduated, or working.
 */
export function CareerOnboardingFields({
  careerStatus,
  register,
  errors,
}: CareerOnboardingFieldsProps): React.JSX.Element | null {
  if (careerStatus === 'studying') {
    return (
      <div className="space-y-4 p-4 rounded-xl bg-white/5 border border-white/10 animate-fade-in">
        <div>
          <label htmlFor="cd-college" className="block text-sm font-medium text-foreground mb-1.5">
            College / University
          </label>
          <input
            id="cd-college"
            type="text"
            className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all"
            placeholder="IIT Delhi"
            {...register('college_name')}
          />
          {errors.college_name && (
            <p className="mt-1.5 text-xs text-destructive">{errors.college_name.message}</p>
          )}
        </div>
        <div>
          <label htmlFor="cd-year" className="block text-sm font-medium text-foreground mb-1.5">
            Current year
          </label>
          <select
            id="cd-year"
            className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary transition-all"
            {...register('college_year')}
          >
            <option value="">Select year</option>
            {['1st', '2nd', '3rd', '4th'].map((y) => (
              <option key={y} value={y}>{y} Year</option>
            ))}
          </select>
          {errors.college_year && (
            <p className="mt-1.5 text-xs text-destructive">{errors.college_year.message}</p>
          )}
        </div>
        <div>
          <label htmlFor="cd-grad-year" className="block text-sm font-medium text-foreground mb-1.5">
            Expected graduation year
          </label>
          <select
            id="cd-grad-year"
            className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary transition-all"
            {...register('graduation_year', { valueAsNumber: true })}
          >
            <option value="">Select year</option>
            {Array.from({ length: 11 }, (_, i) => 2025 + i).map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
          {errors.graduation_year && (
            <p className="mt-1.5 text-xs text-destructive">{errors.graduation_year.message}</p>
          )}
        </div>
      </div>
    )
  }

  if (['graduated', 'working', 'career_switch'].includes(careerStatus)) {
    return (
      <div className="space-y-4 p-4 rounded-xl bg-white/5 border border-white/10 animate-fade-in">
        <div>
          <label htmlFor="cd-college2" className="block text-sm font-medium text-foreground mb-1.5">
            College / University
          </label>
          <input
            id="cd-college2"
            type="text"
            className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all"
            placeholder="IIT Bombay"
            {...register('college_name')}
          />
          {errors.college_name && (
            <p className="mt-1.5 text-xs text-destructive">{errors.college_name.message}</p>
          )}
        </div>
        {careerStatus === 'working' && (
          <div>
            <label htmlFor="cd-company" className="block text-sm font-medium text-foreground mb-1.5">
              Current company
            </label>
            <input
              id="cd-company"
              type="text"
              className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all"
              placeholder="Google, Startup, Freelance…"
              {...register('current_company')}
            />
            {errors.current_company && (
              <p className="mt-1.5 text-xs text-destructive">{errors.current_company.message}</p>
            )}
          </div>
        )}
        <div>
          <label htmlFor="cd-exp" className="block text-sm font-medium text-foreground mb-1.5">
            Years of experience
          </label>
          <select
            id="cd-exp"
            className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary transition-all"
            {...register('years_experience', { valueAsNumber: true })}
          >
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
              <option key={n} value={n}>
                {n === 0 ? 'Fresher (< 1 year)' : `${n} year${n > 1 ? 's' : ''}`}
              </option>
            ))}
          </select>
          {errors.years_experience && (
            <p className="mt-1.5 text-xs text-destructive">{errors.years_experience.message}</p>
          )}
        </div>
      </div>
    )
  }

  return null
}
