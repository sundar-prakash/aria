import React from 'react'
import { cn } from '@/lib/utils/cn'

interface StepIndicatorProps {
  currentStep: number
}

/**
 * Shared step progress indicator component for the onboarding flow.
 */
export function StepIndicator({ currentStep }: StepIndicatorProps): React.JSX.Element {
  return (
    <div className="flex items-center gap-2 mb-8" aria-label={`Step ${currentStep} of 3`}>
      <div className="flex items-center gap-2">
        {[1, 2, 3].map((step) => {
          const isCompleted = step < currentStep
          const isActive = step === currentStep

          return (
            <div key={step} className="flex items-center gap-2">
              <div
                className={cn(
                  'w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all',
                  isActive
                    ? 'bg-primary text-white'
                    : isCompleted
                      ? 'bg-emerald-500 text-white'
                      : 'bg-white/10 text-muted-foreground',
                )}
                aria-current={isActive ? 'step' : undefined}
              >
                {isCompleted ? '✓' : step}
              </div>
              {step < 3 && (
                <div
                  className={cn(
                    'w-12 h-0.5',
                    step < currentStep ? 'bg-emerald-500' : 'bg-white/10'
                  )}
                  aria-hidden="true"
                />
              )}
            </div>
          )
        })}
      </div>
      <span className="ml-2 text-sm text-muted-foreground">Step {currentStep} of 3</span>
    </div>
  )
}
