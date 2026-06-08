'use client'

import React, { useState, useCallback } from 'react'
import { cn } from '@/lib/utils/cn'

interface ResumeUploadProps {
  uploadState: 'idle' | 'uploading' | 'processing' | 'done' | 'error'
  onUploadFile: (file: File) => Promise<void>
}

/**
 * Resume upload dropzone component.
 */
export default function ResumeUpload({
  uploadState,
  onUploadFile,
}: ResumeUploadProps): React.JSX.Element {
  const [isDragging, setIsDragging] = useState(false)

  const handleDrop = useCallback(async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) await onUploadFile(file)
  }, [onUploadFile])

  const handleFileInput = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) await onUploadFile(file)
    e.target.value = ''
  }

  const isBusy = uploadState === 'uploading' || uploadState === 'processing'

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label="Upload resume PDF — drag and drop or click to browse"
      aria-busy={isBusy}
      onDragOver={(e) => {
        e.preventDefault()
        setIsDragging(true)
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      onClick={() => document.getElementById('resume-file-input')?.click()}
      onKeyDown={(e) => e.key === 'Enter' && document.getElementById('resume-file-input')?.click()}
      className={cn(
        'relative glass-card p-12 text-center cursor-pointer transition-all border-2 border-dashed',
        isDragging
          ? 'border-primary bg-primary/10'
          : 'border-white/10 hover:border-primary/40 hover:bg-white/[0.06]',
        isBusy && 'pointer-events-none opacity-70',
      )}
    >
      <input
        id="resume-file-input"
        type="file"
        accept="application/pdf"
        className="sr-only"
        onChange={handleFileInput}
        aria-label="Choose resume file"
      />

      {isBusy ? (
        <div className="space-y-3">
          <div className="w-10 h-10 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" aria-hidden="true" />
          <p className="text-sm font-medium text-foreground">
            {uploadState === 'uploading' ? 'Uploading…' : 'Parsing with AI…'}
          </p>
          <p className="text-xs text-muted-foreground">This may take 10–30 seconds</p>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="text-4xl" aria-hidden="true">📄</div>
          <p className="text-sm font-medium text-foreground">
            Drag your resume here or <span className="text-primary underline">browse files</span>
          </p>
          <p className="text-xs text-muted-foreground">PDF only · Max 5MB</p>
        </div>
      )}
    </div>
  )
}
