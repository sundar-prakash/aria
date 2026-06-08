'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils/cn'
import type { Resume, ParsedResume } from '@/types/resume'
import ATSScoreRing from './ATSScoreRing'
import ATSFeedbackPanel from './ATSFeedbackPanel'
import ResumeUpload from './ResumeUpload'
import { ResumeListSidebar } from './ResumeListSidebar'

interface ResumePageClientProps {
  initialResumes: Resume[]
  userId: string
  profileSkills: string[]
}

type UploadState = 'idle' | 'uploading' | 'processing' | 'done' | 'error'

/**
 * Client component for resume upload and display.
 * Handles drag-and-drop upload, polling parse status, and displaying ATS results.
 */
export default function ResumePageClient({ initialResumes, profileSkills }: ResumePageClientProps): React.JSX.Element {
  const [resumes, setResumes] = useState<Resume[]>(initialResumes)
  const [uploadState, setUploadState] = useState<UploadState>('idle')
  const [selectedResume, setSelectedResume] = useState<Resume | null>(
    initialResumes.find((r) => r.is_active) ?? initialResumes[0] ?? null,
  )

  async function uploadFile(file: File) {
    if (file.type !== 'application/pdf') {
      toast.error('Only PDF files are accepted')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File must be 5MB or less')
      return
    }

    setUploadState('uploading')
    const formData = new FormData()
    formData.append('file', file)

    const res = await fetch('/api/resumes/upload', { method: 'POST', body: formData })
    if (!res.ok) {
      const { error } = await res.json().catch(() => ({ error: 'Upload failed' }))
      toast.error(error)
      setUploadState('error')
      return
    }

    const { resumeId } = await res.json()
    setUploadState('processing')
    toast.info('Parsing your resume with AI…')

    // Poll for completion
    let attempts = 0
    const poll = setInterval(async () => {
      attempts++
      const statusRes = await fetch(`/api/resumes/${resumeId}/status`)
      if (!statusRes.ok) {
        if (statusRes.status === 404 && attempts < 10) {
          // Retry for 404s, might be a DB delay
          return
        }
        clearInterval(poll)
        setUploadState('error')
        const errorData = await statusRes.json().catch(() => ({}))
        toast.error(`Status check failed: ${errorData.details || errorData.error || statusRes.statusText}`)
        return
      }
      const { parseStatus, resume } = await statusRes.json()

      if (parseStatus === 'done') {
        clearInterval(poll)
        setUploadState('done')
        setResumes((prev) => [resume, ...prev.map((r) => ({ ...r, is_active: false }))])
        setSelectedResume(resume)
        toast.success('Resume analyzed! ATS score ready.')
      } else if (parseStatus === 'failed') {
        clearInterval(poll)
        setUploadState('error')
        toast.error('Resume parsing failed. Please try again.')
      } else if (attempts > 30) {
        clearInterval(poll)
        setUploadState('error')
        toast.error('Processing timed out. Please refresh.')
      }
    }, 3000)
  }

  const activeResume = selectedResume

  // Dynamic keyword matching calculation
  const matchedKeywords: string[] = []
  const missingKeywords: string[] = []
  if (activeResume && activeResume.parsed_content) {
    const parsedObj = activeResume.parsed_content as unknown as {
      skills?: {
        technical?: string[]
        soft?: string[]
        tools?: string[]
        languages?: string[]
      }
      summary?: string
      experience?: Array<{ role: string; description: string }>
      projects?: Array<{ name: string; description: string; tech: string[] }>
    }

    const resumeSkillsArray = [
      ...(parsedObj.skills?.technical || []),
      ...(parsedObj.skills?.soft || []),
      ...(parsedObj.skills?.tools || []),
      ...(parsedObj.skills?.languages || [])
    ]
    const resumeTexts = [
      parsedObj.summary || '',
      ...parsedObj.experience?.map((e) => `${e.role} ${e.description}`) || [],
      ...parsedObj.projects?.map((p) => `${p.name} ${p.description} ${p.tech.join(' ')}`) || [],
      ...resumeSkillsArray
    ].join(' ').toLowerCase()

    profileSkills.forEach((skill) => {
      if (resumeTexts.includes(skill.toLowerCase())) {
        matchedKeywords.push(skill)
      } else {
        missingKeywords.push(skill)
      }
    })
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <ResumeUpload uploadState={uploadState} onUploadFile={uploadFile} />

      {/* Resume list + ATS display */}
      {resumes.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <ResumeListSidebar
            resumes={resumes}
            selectedResume={selectedResume}
            setSelectedResume={setSelectedResume}
            setResumes={setResumes}
          />

          {/* ATS score display */}
          {activeResume && (
            <div className="lg:col-span-2 space-y-4">
              {activeResume.parse_status === 'done' && activeResume.ats_score !== null ? (
                <>
                  <ATSScoreRing
                    score={activeResume.ats_score}
                    verdictMessage={
                      (activeResume.parsed_content as unknown as { verdict_message?: string })?.verdict_message ||
                      (activeResume.ats_score >= 71 ? 'Your resume is highly optimized for ATS parsers and closely aligns with the target role.' :
                       activeResume.ats_score >= 41 ? 'Your resume is strong and shows solid alignment. Use suggestions to make it better.' :
                       'Your resume needs revisions. Review the details below to improve.')
                    }
                  />
                  {activeResume.ats_breakdown && (
                    <ATSFeedbackPanel
                      breakdown={activeResume.ats_breakdown}
                      matchedKeywords={matchedKeywords}
                      missingKeywords={missingKeywords}
                      suggestions={activeResume.ats_suggestions || []}
                      rawText={activeResume.raw_text}
                      parsedContent={activeResume.parsed_content as ParsedResume | null}
                      fileSize={activeResume.file_size}
                      atsScore={activeResume.ats_score}
                      fileName={activeResume.file_name}
                    />
                  )}
                </>
              ) : activeResume.parse_status === 'processing' ? (
                <div className="glass-card p-8 text-center space-y-3">
                  <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" aria-hidden="true" />
                  <p className="text-sm text-muted-foreground">Analyzing your resume…</p>
                </div>
              ) : activeResume.parse_status === 'failed' ? (
                <div className="glass-card p-8 text-center" role="alert">
                  <p className="text-destructive font-medium">Parsing failed</p>
                  <p className="text-sm text-muted-foreground mt-1">Please try uploading again.</p>
                </div>
              ) : null}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

