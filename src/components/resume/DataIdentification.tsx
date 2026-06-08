'use client'

import type { DataIdentification as DataIdentificationType } from '@/types/resume-analysis'
import AnalysisCheckItem from './AnalysisCheckItem'

interface DataIdentificationProps {
  data: DataIdentificationType
}

/**
 * Data Identification section — phone, email, LinkedIn, education, work, skills, dates.
 */
export default function DataIdentification({ data }: DataIdentificationProps): React.JSX.Element {
  const checks = [
    data.phoneNumber,
    data.emailAddress,
    data.linkedInUrl,
    data.education,
    data.workHistory,
    data.skillsAchievements,
    data.dateFormatting,
  ]

  const passCount = checks.filter((c) => c.status === 'pass').length

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-foreground uppercase tracking-wider flex items-center gap-2">
          <span className="text-lg">🔍</span> Data Identification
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
