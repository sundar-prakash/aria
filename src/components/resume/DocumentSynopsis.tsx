'use client'

import type { DocumentSynopsis as DocumentSynopsisType } from '@/types/resume-analysis'
import AnalysisCheckItem from './AnalysisCheckItem'

interface DocumentSynopsisProps {
  data: DocumentSynopsisType
}

/**
 * Document Synopsis section — ATS compliance, file type, size, pages, words.
 */
export default function DocumentSynopsis({ data }: DocumentSynopsisProps): React.JSX.Element {
  const checks = [
    data.atsCompliance,
    data.fileType,
    data.fileSize,
    data.pageCount,
    data.wordCount,
  ]

  const passCount = checks.filter((c) => c.status === 'pass').length

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-foreground uppercase tracking-wider flex items-center gap-2">
          <span className="text-lg">📋</span> Document Synopsis
        </h3>
        <span className="text-xs font-semibold text-muted-foreground">
          {passCount}/{checks.length} passed
        </span>
      </div>
      <div className="space-y-2">
        {checks.map((check) => (
          <AnalysisCheckItem key={check.label} {...check} />
        ))}
      </div>
    </div>
  )
}
