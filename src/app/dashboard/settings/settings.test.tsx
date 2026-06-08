import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import SettingsPage from './page'
import SettingsClient from '@/components/dashboard/SettingsClient'

// Mock Next.js router
vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    refresh: vi.fn(),
  }),
  redirect: (url: string) => {
    const error = new Error('NEXT_REDIRECT')
    ;(error as any).digest = `NEXT_REDIRECT;307;${url};`
    throw error
  },
}))

// Mock server auth and supabase helpers
vi.mock('@/lib/supabase/server', () => ({
  getServerUser: vi.fn(),
  createSupabaseServerClient: vi.fn(),
}))

// Mock Supabase browser client
const mockUpdate = vi.fn().mockReturnValue({ eq: vi.fn().mockResolvedValue({ error: null }) })
const mockSupabaseBrowser = {
  auth: {
    getUser: vi.fn().mockResolvedValue({ data: { user: { id: 'test-user-id' } } }),
  },
  from: vi.fn().mockReturnValue({
    update: mockUpdate,
  }),
}
vi.mock('@/lib/supabase/client', () => ({
  getSupabaseBrowserClient: () => mockSupabaseBrowser,
}))

// Mock profile query helpers
vi.mock('@/lib/supabase/queries/profiles', () => ({
  getUserProfile: vi.fn(),
}))

import { getServerUser, createSupabaseServerClient } from '@/lib/supabase/server'
import { getUserProfile } from '@/lib/supabase/queries/profiles'

const mockProfile = {
  id: 'test-user-id',
  full_name: 'Sundar Pichai',
  age: 45,
  gender: 'male',
  phone: '+919876543210',
  linkedin_url: 'https://linkedin.com/in/sundar',
  github_url: 'https://github.com/sundar',
  target_role: 'CEO',
  career_status: 'working',
  experience_level: 'senior',
  college_name: 'IIT Kharagpur',
  college_year: 'NA',
  graduation_year: 2015,
  current_company: 'Google',
  years_experience: 20,
  skills: ['Leadership', 'Strategy'],
  preferred_language: 'en-US',
  gemini_api_key: 'AIza_mock_key',
  onboarding_step: 3,
  is_onboarded: true,
  created_at: null,
  updated_at: null,
}

describe('Settings Page SSR Component', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should redirect if unauthorized', async () => {
    vi.mocked(getServerUser).mockResolvedValueOnce(null)

    let redirected = false
    try {
      await SettingsPage()
    } catch (err: any) {
      if (err.message?.includes('NEXT_REDIRECT') || err.digest?.includes('NEXT_REDIRECT')) {
        redirected = true
      }
    }
    expect(redirected).toBe(true)
  })

  it('should load profile data and render settings structure', async () => {
    vi.mocked(getServerUser).mockResolvedValueOnce({ id: 'test-user-id' } as any)
    vi.mocked(getUserProfile).mockResolvedValueOnce(mockProfile as any)

    const Page = await SettingsPage()
    render(Page)

    expect(screen.getByText('Account Settings')).toBeInTheDocument()
    expect(screen.getByText('Profile Settings')).toBeInTheDocument()
  })
})

describe('SettingsClient Component', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    global.fetch = vi.fn()
  })

  it('should toggle tabs correctly', async () => {
    const { container } = render(<SettingsClient initialProfile={mockProfile as any} />)

    // Verify Tab 1 (Profile Settings) is default active
    expect(container.querySelector('#full-name')).toBeInTheDocument()
    expect(container.querySelector('#api-key')).not.toBeInTheDocument()

    // Click Tab 2 (Gemini API Key)
    const keyTab = screen.getByRole('tab', { name: /Gemini API Key/i })
    fireEvent.click(keyTab)

    // Verify Tab 2 is active
    expect(container.querySelector('#api-key')).toBeInTheDocument()
    expect(container.querySelector('#full-name')).not.toBeInTheDocument()
  })

  it('should display profile validation errors on empty required fields', async () => {
    const { container } = render(<SettingsClient initialProfile={mockProfile as any} />)

    const nameInput = container.querySelector('#full-name') as HTMLInputElement
    fireEvent.change(nameInput, { target: { value: '' } })

    const saveButton = screen.getByRole('button', { name: /Save Settings/i })
    fireEvent.click(saveButton)

    await waitFor(() => {
      expect(screen.getByText('Name must be at least 2 characters')).toBeInTheDocument()
    })
  })

  it('should submit updated profile data to Supabase browser client', async () => {
    const { container } = render(<SettingsClient initialProfile={mockProfile as any} />)

    const nameInput = container.querySelector('#full-name') as HTMLInputElement
    fireEvent.change(nameInput, { target: { value: 'Sundar Updated' } })

    const saveButton = screen.getByRole('button', { name: /Save Settings/i })
    fireEvent.click(saveButton)

    await waitFor(() => {
      expect(mockSupabaseBrowser.from).toHaveBeenCalledWith('profiles')
      expect(mockUpdate).toHaveBeenCalled()
    })
  })

  it('should handle API key updates through POST request', async () => {
    vi.mocked(global.fetch).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true }),
    } as any)

    const { container } = render(<SettingsClient initialProfile={mockProfile as any} />)

    // Navigate to key tab
    const keyTab = screen.getByRole('tab', { name: /Gemini API Key/i })
    fireEvent.click(keyTab)

    // Edit key and submit
    const keyInput = container.querySelector('#api-key') as HTMLInputElement
    fireEvent.change(keyInput, { target: { value: 'AIzaNewValidGeminiKeyFormat' } })

    const updateButton = screen.getByRole('button', { name: /Update API Key/i })
    fireEvent.click(updateButton)

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/profile/gemini-key',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({ api_key: 'AIzaNewValidGeminiKeyFormat' }),
        })
      )
    })
  })
})
