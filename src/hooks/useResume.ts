'use client'

import { useState, useCallback } from 'react'
import { getSupabaseBrowserClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import type { Resume, ATSResult } from '@/types/resume'
import { clientLogger } from '@/lib/client-logger'

interface UseResumeReturn {
  /** Currently active resume */
  activeResume: Resume | null
  /** All user resumes */
  resumes: Resume[]
  /** ATS check result */
  atsResult: ATSResult | null
  /** Upload in progress */
  isUploading: boolean
  /** ATS check in progress */
  isChecking: boolean
  /** Upload a new resume PDF */
  uploadResume: (file: File) => Promise<void>
  /** Trigger ATS check on a resume */
  checkATS: (resumeId: string) => Promise<void>
  /** Refresh resume list */
  refreshResumes: () => Promise<void>
}

/**
 * Hook for resume upload and ATS state management.
 *
 * @returns Resume state and action methods
 */
/**
 * Hook to manage resume uploading, parsing, and ATS score checking.
 */
export function useResume(): UseResumeReturn {
  const [activeResume, setActiveResume] = useState<Resume | null>(null)
  const [resumes, setResumes] = useState<Resume[]>([])
  const [atsResult, setAtsResult] = useState<ATSResult | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [isChecking, setIsChecking] = useState(false)

  const refreshResumes = useCallback(async () => {
    const supabase = getSupabaseBrowserClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data } = await supabase
      .from('resumes')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (data) {
      setResumes(data as unknown as Resume[])
      const active = (data as unknown as Resume[]).find((r) => r.is_active)
      setActiveResume(active ?? null)
    }
  }, [])

  const uploadResume = useCallback(async (file: File) => {
    setIsUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)

      const res = await fetch('/api/resumes/upload', {
        method: 'POST',
        body: formData,
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Upload failed')
      }

      toast.success('Resume uploaded successfully')
      await refreshResumes()
    } catch (err) {
      clientLogger.error('Resume upload failed', err)
      toast.error(err instanceof Error ? err.message : 'Failed to upload resume')
    } finally {
      setIsUploading(false)
    }
  }, [refreshResumes])

  const checkATS = useCallback(async (resumeId: string) => {
    setIsChecking(true)
    try {
      const res = await fetch('/api/ai/ats-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resumeId }),
      })

      if (!res.ok) throw new Error('ATS check failed')

      const result = await res.json()
      setAtsResult(result as ATSResult)
    } catch (err) {
      clientLogger.error('ATS check failed', err)
      toast.error('Failed to run ATS analysis')
    } finally {
      setIsChecking(false)
    }
  }, [])

  return {
    activeResume,
    resumes,
    atsResult,
    isUploading,
    isChecking,
    uploadResume,
    checkATS,
    refreshResumes,
  }
}
