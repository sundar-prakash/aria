'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { ROUTES } from '@/constants/routes'
import { formatRelativeTime } from '@/lib/utils/formatting'
import { cn } from '@/lib/utils/cn'
import type { Interview } from '@/types/interview'
import { InterviewConfigModal } from './InterviewConfigModal'

interface ResumeOption {
  id: string
  file_name: string
  created_at: string
}

interface InterviewListClientProps {
  initialInterviews: Interview[]
  resumes: ResumeOption[]
  defaultTargetRole: string
  hasApiKey: boolean
}

/**
 * Renders the candidate dashboard view listing historical simulations and providing configuration options.
 */
export default function InterviewListClient({
  initialInterviews,
  resumes,
  defaultTargetRole,
  hasApiKey,
}: InterviewListClientProps): React.JSX.Element {
  const [isOpen, setIsOpen] = useState(false)
  const [interviews] = useState<Interview[]>(initialInterviews)

  const [searchTerm, setSearchTerm] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 6

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value)
    setCurrentPage(1)
  }

  const handleTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setTypeFilter(e.target.value)
    setCurrentPage(1)
  }

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setStatusFilter(e.target.value)
    setCurrentPage(1)
  }

  const filteredInterviews = interviews.filter((interview) => {
    const matchesSearch = interview.target_role.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesType = typeFilter === 'all' || interview.interview_type === typeFilter
    const matchesStatus = statusFilter === 'all' || interview.status === statusFilter
    return matchesSearch && matchesType && matchesStatus
  })

  const totalPages = Math.ceil(filteredInterviews.length / itemsPerPage)
  const paginatedInterviews = filteredInterviews.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-foreground">All Session Logs</h2>
        <button
          onClick={() => setIsOpen(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm text-white bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 transition-all shadow-lg shadow-purple-500/20 active:scale-95"
        >
          🎙️ New Simulation
        </button>
      </div>

      {!hasApiKey && process.env.NEXT_PUBLIC_MOCK_SUPABASE !== 'true' && (
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-sm text-amber-300 flex justify-between items-center">
          <span>⚠️ You need to add a Gemini API key to start interviews.</span>
          <Link href={ROUTES.SETTINGS} className="underline font-semibold hover:text-amber-200">
            Configure Settings →
          </Link>
        </div>
      )}

      {initialInterviews.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-2xl bg-white/[0.02] border border-white/5">
          <div>
            <label htmlFor="filter-search" className="sr-only">Search roles</label>
            <input
              id="filter-search"
              type="text"
              placeholder="Search target role..."
              value={searchTerm}
              onChange={handleSearchChange}
              className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all"
            />
          </div>
          <div>
            <label htmlFor="filter-type" className="sr-only">Filter by type</label>
            <select
              id="filter-type"
              value={typeFilter}
              onChange={handleTypeChange}
              className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary transition-all"
            >
              <option value="all">All Types</option>
              <option value="technical">Technical</option>
              <option value="behavioral">Behavioral</option>
              <option value="hr">HR</option>
              <option value="mixed">Mixed</option>
              <option value="system_design">System Design</option>
            </select>
          </div>
          <div>
            <label htmlFor="filter-status" className="sr-only">Filter by status</label>
            <select
              id="filter-status"
              value={statusFilter}
              onChange={handleStatusChange}
              className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary transition-all"
            >
              <option value="all">All Statuses</option>
              <option value="completed">Completed</option>
              <option value="in_progress">In Progress</option>
              <option value="pending">Pending</option>
            </select>
          </div>
        </div>
      )}

      {initialInterviews.length === 0 ? (
        <div className="glass-card p-12 text-center border border-white/5">
          <div className="text-5xl mb-4" aria-hidden="true">🎙️</div>
          <h3 className="text-lg font-semibold text-foreground mb-1">No simulations recorded</h3>
          <p className="text-sm text-muted-foreground mb-6 max-w-sm mx-auto">
            Get started by starting a mock interview simulation. ARIA will grade and give you feedback.
          </p>
          <button
            onClick={() => setIsOpen(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium text-white bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 transition-all"
          >
            Start your first simulation
          </button>
        </div>
      ) : (
        <>
          {filteredInterviews.length === 0 ? (
            <div className="glass-card p-12 text-center border border-white/5 bg-white/[0.01]">
              <div className="text-4xl mb-3" aria-hidden="true">🔍</div>
              <h3 className="text-md font-semibold text-foreground mb-1">No matches found</h3>
              <p className="text-xs text-muted-foreground">
                Try adjusting your search term or filters.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {paginatedInterviews.map((interview) => (
                <div
                  key={interview.id}
                  className="glass-card p-6 border border-white/5 hover:border-purple-500/30 transition-all flex flex-col justify-between group relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-purple-500/5 to-transparent rounded-bl-full pointer-events-none group-hover:from-purple-500/10 transition-all" />
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-muted-foreground capitalize">
                        {interview.interview_type.replace('_', ' ')}
                      </span>
                      <span
                        className={cn(
                          'text-xs px-2 py-0.5 rounded-full font-medium',
                          interview.status === 'completed'
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : interview.status === 'in_progress'
                              ? 'bg-blue-500/20 text-blue-400'
                              : 'bg-white/10 text-muted-foreground',
                        )}
                      >
                        {interview.status.replace('_', ' ')}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-foreground truncate group-hover:text-primary transition-colors">
                      {interview.target_role}
                    </h3>
                    <p className="text-xs text-muted-foreground mt-1 capitalize">
                      Difficulty: {interview.difficulty} · {interview.total_questions} Questions
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">
                      {formatRelativeTime(interview.created_at)}
                    </span>

                    {interview.status === 'completed' ? (
                      <Link
                        href={ROUTES.INTERVIEW_DETAIL(interview.id)}
                        className="text-xs font-semibold text-primary hover:text-primary-hover transition-colors flex items-center gap-1 group/btn"
                      >
                        View Feedback
                        <span className="group-hover/btn:translate-x-0.5 transition-transform" aria-hidden="true">→</span>
                      </Link>
                    ) : interview.status === 'pending' || interview.status === 'preflight' ? (
                      <Link
                        href={ROUTES.INTERVIEW_SETUP(interview.id)}
                        className="text-xs font-semibold text-blue-400 hover:text-blue-300 transition-colors flex items-center gap-1 group/btn"
                      >
                        Resume Setup
                        <span className="group-hover/btn:translate-x-0.5 transition-transform" aria-hidden="true">→</span>
                      </Link>
                    ) : (
                      <Link
                        href={ROUTES.INTERVIEW_SESSION(interview.id)}
                        className="text-xs font-semibold text-amber-400 hover:text-amber-300 transition-colors flex items-center gap-1 group/btn"
                      >
                        Resume Session
                        <span className="group-hover/btn:translate-x-0.5 transition-transform" aria-hidden="true">→</span>
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <nav
              role="navigation"
              aria-label="Pagination Navigation"
              className="flex items-center justify-between pt-4 border-t border-white/5"
            >
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-foreground bg-white/5 border border-white/10 hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-[0.98]"
                aria-label="Go to previous page"
              >
                Previous
              </button>
              
              <div className="flex gap-1.5 animate-fade-in" aria-label="Page selection">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={cn(
                      'w-8 h-8 rounded-lg text-xs font-bold transition-all',
                      currentPage === page
                        ? 'bg-primary text-white shadow-lg shadow-primary/20'
                        : 'bg-white/5 text-muted-foreground hover:bg-white/10'
                    )}
                    aria-label={`Go to page ${page}`}
                    aria-current={currentPage === page ? 'page' : undefined}
                  >
                    {page}
                  </button>
                ))}
              </div>

              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-foreground bg-white/5 border border-white/10 hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-[0.98]"
                aria-label="Go to next page"
              >
                Next
              </button>
            </nav>
          )}
        </>
      )}

      <InterviewConfigModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        resumes={resumes}
        defaultTargetRole={defaultTargetRole}
        hasApiKey={hasApiKey}
      />
    </div>
  )
}
