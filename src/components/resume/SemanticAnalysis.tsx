'use client'

import type { SemanticAnalysis as SemanticAnalysisType } from '@/types/resume-analysis'
import AnalysisCheckItem from './AnalysisCheckItem'

interface SemanticAnalysisProps {
  data: SemanticAnalysisType
}

/**
 * Semantic Analysis section — measurable achievements, soft/hard skills, efficiency ratio.
 */
export default function SemanticAnalysis({ data }: SemanticAnalysisProps): React.JSX.Element {
  const checks = [
    data.measurableAchievements,
    data.softSkills,
    data.hardSkills,
    data.skillsEfficiencyRatio,
  ]

  const passCount = checks.filter((c) => c.status === 'pass').length

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-foreground uppercase tracking-wider flex items-center gap-2">
          <span className="text-lg">🧠</span> Semantic Analysis
        </h3>
        <span className="text-xs font-semibold text-muted-foreground">
          {passCount}/{checks.length} passed
        </span>
      </div>
      <div className="space-y-2">
        {/* Measurable Achievements */}
        <AnalysisCheckItem {...data.measurableAchievements}>
          {data.measurableAchievements.achievements.length > 0 && (
            <div className="space-y-1.5 mt-2">
              {data.measurableAchievements.achievements.map((a, i) => (
                <div
                  key={i}
                  className="text-xs text-muted-foreground bg-black/20 px-3 py-2 rounded-lg border border-white/5 leading-relaxed"
                >
                  <span className="text-emerald-400 font-mono mr-1.5">→</span>
                  {a}
                </div>
              ))}
            </div>
          )}
        </AnalysisCheckItem>

        {/* Soft Skills */}
        <AnalysisCheckItem {...data.softSkills}>
          {data.softSkills.skills.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              {data.softSkills.skills.map((skill) => (
                <span
                  key={skill}
                  className="text-[11px] px-2.5 py-1 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 font-medium"
                >
                  {skill}
                </span>
              ))}
            </div>
          )}
        </AnalysisCheckItem>

        {/* Hard Skills */}
        <AnalysisCheckItem {...data.hardSkills}>
          {data.hardSkills.skills.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              {data.hardSkills.skills.map((skill) => (
                <span
                  key={skill}
                  className="text-[11px] px-2.5 py-1 rounded-full bg-violet-500/10 text-violet-400 border border-violet-500/20 font-medium"
                >
                  {skill}
                </span>
              ))}
            </div>
          )}
        </AnalysisCheckItem>

        {/* Skills Efficiency Ratio */}
        <AnalysisCheckItem {...data.skillsEfficiencyRatio}>
          <div className="flex items-center gap-2 mt-2">
            <span className="text-2xl font-bold text-foreground">{data.skillsEfficiencyRatio.ratio.toFixed(2)}</span>
            <span className="text-xs text-muted-foreground">skills per 100 words</span>
          </div>
        </AnalysisCheckItem>
      </div>
    </div>
  )
}
