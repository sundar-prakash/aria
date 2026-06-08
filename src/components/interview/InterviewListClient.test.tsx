import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import InterviewListClient from './InterviewListClient'
import type { Interview } from '@/types/interview'

// Mock next/navigation
vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    refresh: vi.fn(),
  }),
  useSearchParams: () => ({
    get: vi.fn(),
  }),
}))

const mockInterviews: Interview[] = [
  {
    id: 'int-1',
    user_id: 'user-1',
    target_role: 'Frontend Developer',
    interview_type: 'technical',
    difficulty: 'mid',
    status: 'completed',
    total_questions: 5,
    completed_questions: 5,
    current_question: 5,
    duration_seconds: 600,
    created_at: new Date(Date.now() - 3600000).toISOString(),
    recording_path: null,
    recording_url: null,
    gemini_tokens_used: 1200,
    resume_id: null,
    started_at: new Date(Date.now() - 3600000).toISOString(),
    completed_at: new Date(Date.now() - 3600000 + 600000).toISOString(),
  },
  {
    id: 'int-2',
    user_id: 'user-1',
    target_role: 'Product Manager',
    interview_type: 'behavioral',
    difficulty: 'senior',
    status: 'in_progress',
    total_questions: 4,
    completed_questions: 2,
    current_question: 2,
    duration_seconds: 500,
    created_at: new Date(Date.now() - 7200000).toISOString(),
    recording_path: null,
    recording_url: null,
    gemini_tokens_used: 800,
    resume_id: null,
    started_at: new Date(Date.now() - 7200000).toISOString(),
    completed_at: null,
  },
  {
    id: 'int-3',
    user_id: 'user-1',
    target_role: 'Backend Engineer',
    interview_type: 'system_design',
    difficulty: 'senior',
    status: 'completed',
    total_questions: 6,
    completed_questions: 6,
    current_question: 6,
    duration_seconds: 800,
    created_at: new Date(Date.now() - 10800000).toISOString(),
    recording_path: null,
    recording_url: null,
    gemini_tokens_used: 1500,
    resume_id: null,
    started_at: new Date(Date.now() - 10800000).toISOString(),
    completed_at: new Date(Date.now() - 10800000 + 800000).toISOString(),
  },
  {
    id: 'int-4',
    user_id: 'user-1',
    target_role: 'Data Scientist',
    interview_type: 'technical',
    difficulty: 'junior',
    status: 'pending',
    total_questions: 3,
    completed_questions: 0,
    current_question: 0,
    duration_seconds: 0,
    created_at: new Date(Date.now() - 14400000).toISOString(),
    recording_path: null,
    recording_url: null,
    gemini_tokens_used: 0,
    resume_id: null,
    started_at: null,
    completed_at: null,
  },
  {
    id: 'int-5',
    user_id: 'user-1',
    target_role: 'Frontend Engineer',
    interview_type: 'technical',
    difficulty: 'junior',
    status: 'completed',
    total_questions: 5,
    completed_questions: 5,
    current_question: 5,
    duration_seconds: 400,
    created_at: new Date(Date.now() - 18000000).toISOString(),
    recording_path: null,
    recording_url: null,
    gemini_tokens_used: 1000,
    resume_id: null,
    started_at: new Date(Date.now() - 18000000).toISOString(),
    completed_at: new Date(Date.now() - 18000000 + 400000).toISOString(),
  },
  {
    id: 'int-6',
    user_id: 'user-1',
    target_role: 'DevOps Architect',
    interview_type: 'mixed',
    difficulty: 'senior',
    status: 'completed',
    total_questions: 5,
    completed_questions: 5,
    current_question: 5,
    duration_seconds: 700,
    created_at: new Date(Date.now() - 21600000).toISOString(),
    recording_path: null,
    recording_url: null,
    gemini_tokens_used: 1300,
    resume_id: null,
    started_at: new Date(Date.now() - 21600000).toISOString(),
    completed_at: new Date(Date.now() - 21600000 + 700000).toISOString(),
  },
  {
    id: 'int-7',
    user_id: 'user-1',
    target_role: 'Engineering Manager',
    interview_type: 'hr',
    difficulty: 'senior',
    status: 'completed',
    total_questions: 5,
    completed_questions: 5,
    current_question: 5,
    duration_seconds: 900,
    created_at: new Date(Date.now() - 25200000).toISOString(),
    recording_path: null,
    recording_url: null,
    gemini_tokens_used: 1800,
    resume_id: null,
    started_at: new Date(Date.now() - 25200000).toISOString(),
    completed_at: new Date(Date.now() - 25200000 + 900000).toISOString(),
  },
]

describe('InterviewListClient Component', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders all logs header and empty state when no interviews exist', () => {
    render(
      <InterviewListClient
        initialInterviews={[]}
        resumes={[]}
        defaultTargetRole="Software Engineer"
        hasApiKey={true}
      />
    )

    expect(screen.getByText('All Session Logs')).toBeInTheDocument()
    expect(screen.getByText('No simulations recorded')).toBeInTheDocument()
  })

  it('renders search input, filter selects, and items on the first page', () => {
    render(
      <InterviewListClient
        initialInterviews={mockInterviews}
        resumes={[]}
        defaultTargetRole="Software Engineer"
        hasApiKey={true}
      />
    )

    // Verify filters are visible
    expect(screen.getByPlaceholderText('Search target role...')).toBeInTheDocument()
    expect(screen.getByLabelText('Filter by type')).toBeInTheDocument()
    expect(screen.getByLabelText('Filter by status')).toBeInTheDocument()

    // 6 items should be rendered on the first page
    expect(screen.getByText('Frontend Developer')).toBeInTheDocument()
    expect(screen.getByText('Product Manager')).toBeInTheDocument()
    expect(screen.getByText('Backend Engineer')).toBeInTheDocument()
    expect(screen.getByText('Data Scientist')).toBeInTheDocument()
    expect(screen.getByText('Frontend Engineer')).toBeInTheDocument()
    expect(screen.getByText('DevOps Architect')).toBeInTheDocument()

    // 7th item should not be rendered
    expect(screen.queryByText('Engineering Manager')).not.toBeInTheDocument()
  })

  it('filters interviews by search term', () => {
    render(
      <InterviewListClient
        initialInterviews={mockInterviews}
        resumes={[]}
        defaultTargetRole="Software Engineer"
        hasApiKey={true}
      />
    )

    const searchInput = screen.getByPlaceholderText('Search target role...')
    fireEvent.change(searchInput, { target: { value: 'frontend' } })

    // Only Frontend Developer and Frontend Engineer should match
    expect(screen.getByText('Frontend Developer')).toBeInTheDocument()
    expect(screen.getByText('Frontend Engineer')).toBeInTheDocument()
    expect(screen.queryByText('Product Manager')).not.toBeInTheDocument()
  })

  it('filters interviews by type', () => {
    render(
      <InterviewListClient
        initialInterviews={mockInterviews}
        resumes={[]}
        defaultTargetRole="Software Engineer"
        hasApiKey={true}
      />
    )

    const typeSelect = screen.getByLabelText('Filter by type')
    fireEvent.change(typeSelect, { target: { value: 'behavioral' } })

    // Only Product Manager is behavioral
    expect(screen.getByText('Product Manager')).toBeInTheDocument()
    expect(screen.queryByText('Frontend Developer')).not.toBeInTheDocument()
  })

  it('filters interviews by status', () => {
    render(
      <InterviewListClient
        initialInterviews={mockInterviews}
        resumes={[]}
        defaultTargetRole="Software Engineer"
        hasApiKey={true}
      />
    )

    const statusSelect = screen.getByLabelText('Filter by status')
    fireEvent.change(statusSelect, { target: { value: 'in_progress' } })

    // Only Product Manager is in_progress
    expect(screen.getByText('Product Manager')).toBeInTheDocument()
    expect(screen.queryByText('Frontend Developer')).not.toBeInTheDocument()
  })

  it('paginates items correctly', () => {
    render(
      <InterviewListClient
        initialInterviews={mockInterviews}
        resumes={[]}
        defaultTargetRole="Software Engineer"
        hasApiKey={true}
      />
    )

    // Page 1 should show first 6
    expect(screen.getByText('Frontend Developer')).toBeInTheDocument()
    expect(screen.queryByText('Engineering Manager')).not.toBeInTheDocument()

    // Click next page or page 2
    const page2Button = screen.getByLabelText('Go to page 2')
    fireEvent.click(page2Button)

    // Page 2 should show the 7th item and hide the first 6
    expect(screen.getByText('Engineering Manager')).toBeInTheDocument()
    expect(screen.queryByText('Frontend Developer')).not.toBeInTheDocument()
  })
})
