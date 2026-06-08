'use client'

import React from 'react'
import Link from 'next/link'
import { toast } from 'sonner'
import { cn } from '@/lib/utils/cn'
import { formatFileSize, formatDate } from '@/lib/utils/formatting'
import type { Resume } from '@/types/resume'

interface ResumeListSidebarProps {
  resumes: Resume[]
  selectedResume: Resume | null
  setSelectedResume: (resume: Resume | null) => void
  setResumes: React.Dispatch<React.SetStateAction<Resume[]>>
}

export function ResumeListSidebar({
  resumes,
  selectedResume,
  setSelectedResume,
  setResumes,
}: ResumeListSidebarProps): React.JSX.Element {
  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Your Resumes</h2>
        {resumes.length > 1 && (
          <Link
            href="/dashboard/resume/compare"
            className="text-xs font-semibold text-primary hover:text-primary-hover transition-colors"
          >
            Compare Versions →
          </Link>
        )}
      </div>
      {resumes.map((resume) => (
        <div
          key={resume.id}
          onClick={() => setSelectedResume(resume)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              setSelectedResume(resume)
            }
          }}
          role="button"
          tabIndex={0}
          className={cn(
            'w-full text-left p-4 rounded-xl border transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary',
            selectedResume?.id === resume.id
              ? 'border-primary bg-primary/10'
              : 'border-white/10 bg-white/5 hover:bg-white/10',
          )}
        >
          <div className="flex items-center gap-3">
            <span className="text-2xl" aria-hidden="true">📄</span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-foreground truncate">{resume.file_name}</p>
              <p className="text-xs text-muted-foreground">
                {formatDate(resume.created_at)}
                {resume.file_size ? ` · ${formatFileSize(resume.file_size)}` : ''}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {resume.is_active ? (
                <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-medium flex-shrink-0">
                  Active
                </span>
              ) : (
                <button
                  onClick={async (e) => {
                    e.stopPropagation()
                    try {
                      const patchRes = await fetch(`/api/resumes/${resume.id}`, { method: 'PATCH' })
                      if (!patchRes.ok) throw new Error('Failed to set active')
                      setResumes((prev) =>
                        prev.map((r) => ({ ...r, is_active: r.id === resume.id }))
                      )
                      toast.success('Active resume updated')
                    } catch {
                      toast.error('Failed to change active resume')
                    }
                  }}
                  className="text-xs px-2 py-0.5 rounded-full bg-white/5 text-muted-foreground hover:bg-primary/20 hover:text-primary border border-white/10 hover:border-primary/30 font-medium flex-shrink-0 transition-all"
                  title="Set as Active Resume"
                >
                  Set Active
                </button>
              )}
              <button
                onClick={async (e) => {
                  e.stopPropagation()
                  if (!confirm('Are you sure you want to delete this resume?')) return

                  try {
                    const deleteRes = await fetch(`/api/resumes/${resume.id}`, { method: 'DELETE' })
                    if (!deleteRes.ok) throw new Error('Delete failed')

                    setResumes((prev) => {
                      const updated = prev.filter((r) => r.id !== resume.id)
                      if (resume.is_active && updated.length > 0) {
                        updated[0].is_active = true
                      }
                      return updated
                    })

                    if (selectedResume?.id === resume.id) {
                      const remaining = resumes.filter((r) => r.id !== resume.id)
                      const nextSelected = remaining[0] ?? null
                      if (nextSelected && resume.is_active) {
                        nextSelected.is_active = true
                      }
                      setSelectedResume(nextSelected)
                    }
                    toast.success('Resume deleted successfully')
                  } catch (err) {
                    toast.error('Failed to delete resume')
                  }
                }}
                className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-white/10 transition-colors"
                title="Delete Resume"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.5}
                  stroke="currentColor"
                  className="w-4 h-4"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0"
                  />
                </svg>
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
