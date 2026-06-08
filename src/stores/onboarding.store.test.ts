import { describe, it, expect, beforeEach } from 'vitest'
import { useOnboardingStore } from './onboarding.store'

describe('useOnboardingStore', () => {
  beforeEach(() => {
    useOnboardingStore.getState().reset()
  })

  it('should initialize with default empty values', () => {
    const state = useOnboardingStore.getState()
    expect(state.full_name).toBe('')
    expect(state.age).toBe('')
    expect(state.gender).toBe('')
    expect(state.skills).toEqual([])
    expect(state.preferred_language).toBe('en-IN')
  })

  it('should update personal details correctly', () => {
    useOnboardingStore.getState().setPersonalDetails({
      full_name: 'Alice Smith',
      age: 25,
      gender: 'female',
    })

    const state = useOnboardingStore.getState()
    expect(state.full_name).toBe('Alice Smith')
    expect(state.age).toBe(25)
    expect(state.gender).toBe('female')
    expect(state.target_role).toBe('') // Unaltered
  })

  it('should update career details correctly', () => {
    useOnboardingStore.getState().setCareerDetails({
      target_role: 'Frontend Engineer',
      skills: ['React', 'TypeScript'],
      years_experience: 3,
    })

    const state = useOnboardingStore.getState()
    expect(state.target_role).toBe('Frontend Engineer')
    expect(state.skills).toEqual(['React', 'TypeScript'])
    expect(state.years_experience).toBe(3)
    expect(state.full_name).toBe('') // Unaltered
  })

  it('should reset state correctly', () => {
    useOnboardingStore.getState().setPersonalDetails({
      full_name: 'Alice Smith',
      age: 25,
    })

    useOnboardingStore.getState().reset()

    const state = useOnboardingStore.getState()
    expect(state.full_name).toBe('')
    expect(state.age).toBe('')
  })
})
