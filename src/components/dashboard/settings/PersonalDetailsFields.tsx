'use client'

import React from 'react'
import { UseFormRegister, FieldErrors, UseFormSetValue } from 'react-hook-form'
import { z } from 'zod'
import { PersonalDetailsSchema, CareerDetailsSchema } from '@/lib/utils/validation'
import { cn } from '@/lib/utils/cn'

const SettingsProfileSchema = PersonalDetailsSchema.merge(CareerDetailsSchema)
type SettingsProfileInput = z.infer<typeof SettingsProfileSchema>

const GENDER_OPTIONS = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'non_binary', label: 'Non-binary' },
  { value: 'prefer_not_to_say', label: 'Prefer not to say' },
] as const

interface PersonalDetailsFieldsProps {
  register: UseFormRegister<SettingsProfileInput>
  setValue: UseFormSetValue<SettingsProfileInput>
  errors: FieldErrors<SettingsProfileInput>
  experienceLevel: SettingsProfileInput['experience_level']
}

export function PersonalDetailsFields({
  register,
  setValue,
  errors,
  experienceLevel,
}: PersonalDetailsFieldsProps): React.JSX.Element {
  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Full name */}
        <div>
          <label htmlFor="full-name" className="block text-sm font-medium text-foreground mb-1.5">
            Full name <span className="text-destructive">*</span>
          </label>
          <input
            id="full-name"
            type="text"
            className={cn(
              'w-full px-4 py-3 rounded-xl bg-white/5 border text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all',
              errors.full_name ? 'border-destructive' : 'border-white/10'
            )}
            {...register('full_name')}
          />
          {errors.full_name && (
            <p className="mt-1 text-xs text-destructive">{errors.full_name.message}</p>
          )}
        </div>

        {/* Age */}
        <div>
          <label htmlFor="age" className="block text-sm font-medium text-foreground mb-1.5">
            Age <span className="text-destructive">*</span>
          </label>
          <input
            id="age"
            type="number"
            className={cn(
              'w-full px-4 py-3 rounded-xl bg-white/5 border text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all',
              errors.age ? 'border-destructive' : 'border-white/10'
            )}
            {...register('age', { valueAsNumber: true })}
          />
          {errors.age && (
            <p className="mt-1 text-xs text-destructive">{errors.age.message}</p>
          )}
        </div>
      </div>

      {/* Gender */}
      <div>
        <span className="block text-sm font-medium text-foreground mb-2">Gender <span className="text-destructive">*</span></span>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {GENDER_OPTIONS.map((opt) => (
            <label
              key={opt.value}
              htmlFor={`gender-${opt.value}`}
              className="flex items-center gap-2 p-3 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 cursor-pointer transition-all has-[input:checked]:border-primary has-[input:checked]:bg-primary/10"
            >
              <input
                id={`gender-${opt.value}`}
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
          <p className="mt-1 text-xs text-destructive">{errors.gender.message}</p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        {/* Phone */}
        <div>
          <label htmlFor="phone" className="block text-sm font-medium text-foreground mb-1.5">Phone</label>
          <input
            id="phone"
            type="tel"
            className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary transition-all"
            placeholder="+91 98765 43210"
            {...register('phone')}
          />
        </div>

        {/* LinkedIn */}
        <div>
          <label htmlFor="linkedin" className="block text-sm font-medium text-foreground mb-1.5">LinkedIn URL</label>
          <input
            id="linkedin"
            type="url"
            className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary transition-all"
            placeholder="https://linkedin.com/in/username"
            {...register('linkedin_url')}
          />
        </div>

        {/* GitHub */}
        <div>
          <label htmlFor="github" className="block text-sm font-medium text-foreground mb-1.5">GitHub URL</label>
          <input
            id="github"
            type="url"
            className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary transition-all"
            placeholder="https://github.com/username"
            {...register('github_url')}
          />
        </div>
      </div>

      <div className="border-t border-white/5 pt-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Target role */}
          <div>
            <label htmlFor="target-role" className="block text-sm font-medium text-foreground mb-1.5">
              Target Job Role <span className="text-destructive">*</span>
            </label>
            <input
              id="target-role"
              type="text"
              className={cn(
                'w-full px-4 py-3 rounded-xl bg-white/5 border text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all',
                errors.target_role ? 'border-destructive' : 'border-white/10'
              )}
              placeholder="e.g. Software Engineer"
              {...register('target_role')}
            />
            {errors.target_role && (
              <p className="mt-1 text-xs text-destructive">{errors.target_role.message}</p>
            )}
          </div>

          {/* Career Status */}
          <div>
            <label htmlFor="career-status" className="block text-sm font-medium text-foreground mb-1.5">
              Career Status <span className="text-destructive">*</span>
            </label>
            <select
              id="career-status"
              className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary transition-all"
              {...register('career_status')}
            >
              <option value="studying">Student (Currently studying)</option>
              <option value="graduated">Recent Graduate (Looking for jobs)</option>
              <option value="working">Working Professional</option>
              <option value="career_switch">Career Switcher</option>
            </select>
          </div>
        </div>

        <div className="space-y-5">
          {/* Target level */}
          <div>
            <span className="block text-sm font-medium text-foreground mb-1.5">Target Experience Level <span className="text-destructive">*</span></span>
            <div className="flex flex-wrap gap-2">
              {['intern', 'fresher', 'junior', 'mid', 'senior'].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setValue('experience_level', lvl as unknown as SettingsProfileInput['experience_level'])}
                  className={cn(
                    'flex-1 min-w-[72px] sm:min-w-[80px] py-2.5 px-3 sm:py-3 sm:px-4 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer',
                    experienceLevel === lvl
                      ? 'bg-primary text-white'
                      : 'bg-white/5 text-muted-foreground hover:bg-white/10'
                  )}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          {/* Preferred Accent */}
          <div>
            <label htmlFor="accent" className="block text-sm font-medium text-foreground mb-1.5">Preferred Accent</label>
            <select
              id="accent"
              className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary transition-all"
              {...register('preferred_language')}
            >
              <option value="en-IN">Indian English (en-IN)</option>
              <option value="en-US">American English (en-US)</option>
              <option value="en-GB">British English (en-GB)</option>
            </select>
          </div>
        </div>
      </div>
    </>
  )
}
