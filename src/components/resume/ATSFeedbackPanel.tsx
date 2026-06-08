'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils/cn'
import type { ATSBreakdown, ATSSuggestion, ParsedResume } from '@/types/resume'
import { SuggestionItem } from './SuggestionItem'
import { SECTION_MAX_SCORES, SECTION_DISPLAY_NAMES } from './ats.constants'
import FullAnalysisPanel from './FullAnalysisPanel'

interface ATSFeedbackPanelProps {
  breakdown: ATSBreakdown
  matchedKeywords: string[]
  missingKeywords: string[]
  suggestions: ATSSuggestion[]
  rawText?: string | null
  parsedContent?: ParsedResume | null
  fileSize?: number | null
  atsScore?: number | null
  fileName?: string
  className?: string
}

type TabType = 'breakdown' | 'keywords' | 'suggestions' | 'analysis'


export default function ATSFeedbackPanel({
  breakdown,
  matchedKeywords,
  missingKeywords,
  suggestions,
  rawText,
  parsedContent,
  fileSize,
  atsScore,
  fileName,
  className,
}: ATSFeedbackPanelProps): React.JSX.Element {
  const [activeTab, setActiveTab] = useState<TabType>('breakdown')

  const hasAnalysisData = !!rawText && !!parsedContent

  const tabs: { id: TabType; label: string; count?: number }[] = [
    { id: 'breakdown', label: 'Score Breakdown' },
    { id: 'keywords', label: 'Keywords', count: matchedKeywords.length + missingKeywords.length },
    { id: 'suggestions', label: 'Suggestions', count: suggestions.length },
    ...(hasAnalysisData ? [{ id: 'analysis' as TabType, label: 'Full Analysis' }] : []),
  ]

  // Group suggestions by priority
  const highPriority = suggestions.filter((s) => s.priority === 'high')
  const mediumPriority = suggestions.filter((s) => s.priority === 'medium')
  const lowPriority = suggestions.filter((s) => s.priority === 'low')

  return (
    <div className={cn('glass-card flex flex-col overflow-hidden', className)}>
      {/* Tabs header */}
      <div className="flex border-b border-white/5 bg-white/[0.01]" role="tablist" aria-label="ATS Analysis Details">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={activeTab === tab.id}
            aria-controls={`panel-${tab.id}`}
            id={`tab-${tab.id}`}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              'flex-1 sm:flex-initial px-6 py-4 text-sm font-semibold border-b-2 -mb-[2px] transition-all focus:outline-none focus-visible:bg-white/5 flex items-center justify-center gap-2',
              activeTab === tab.id
                ? 'border-primary text-foreground bg-primary/5'
                : 'border-transparent text-muted-foreground hover:text-foreground hover:bg-white/[0.02]',
            )}
          >
            {tab.label}
            {tab.count !== undefined && tab.count > 0 && (
              <span
                className={cn(
                  'text-[10px] px-2 py-0.5 rounded-full font-bold',
                  activeTab === tab.id ? 'bg-primary/20 text-primary' : 'bg-white/10 text-muted-foreground',
                )}
              >
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Tab Panels */}
      <div className="p-6 flex-1 bg-white/[0.01]">
        {/* Breakdown Panel */}
        {activeTab === 'breakdown' && (
          <div
            id="panel-breakdown"
            role="tabpanel"
            aria-labelledby="tab-breakdown"
            className="space-y-5 animate-fade-in"
          >
            <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2">Section Scores</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
              {Object.entries(breakdown).map(([section, score]) => {
                const max = SECTION_MAX_SCORES[section as keyof typeof SECTION_MAX_SCORES] ?? 10
                const percent = Math.min(100, Math.round((score / max) * 100))

                const scoreColor =
                  percent >= 75 ? 'text-emerald-400' :
                  percent >= 50 ? 'text-amber-400' :
                  'text-red-400'

                const barColor =
                  percent >= 75 ? 'bg-emerald-400' :
                  percent >= 50 ? 'bg-amber-400' :
                  'bg-red-400'

                return (
                  <div key={section} className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-medium text-foreground">{SECTION_DISPLAY_NAMES[section] || section}</span>
                      <span className="font-semibold">
                        <span className={scoreColor}>{score}</span>
                        <span className="text-muted-foreground"> / {max}</span>
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-white/5 overflow-hidden">
                      <div
                        className={cn('h-full rounded-full transition-all duration-1000', barColor)}
                        style={{ width: `${percent}%` }}
                        role="progressbar"
                        aria-valuenow={score}
                        aria-valuemin={0}
                        aria-valuemax={max}
                        aria-label={`${section} score: ${score} out of ${max}`}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Keywords Panel */}
        {activeTab === 'keywords' && (
          <div
            id="panel-keywords"
            role="tabpanel"
            aria-labelledby="tab-keywords"
            className="space-y-6 animate-fade-in"
          >
            {/* Matched Keywords */}
            <div className="space-y-3">
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                <span className="text-emerald-400 font-bold">✓</span> Matched Keywords ({matchedKeywords.length})
              </h4>
              {matchedKeywords.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {matchedKeywords.map((keyword, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center gap-1 text-xs px-3 py-1 rounded-full border bg-emerald-500/5 text-emerald-400 border-emerald-500/20 font-medium"
                    >
                      <span aria-hidden="true">✓</span> {keyword}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground italic">No keywords matched yet.</p>
              )}
            </div>

            {/* Missing Keywords */}
            <div className="space-y-3 pt-2">
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                <span className="text-red-400 font-bold">⚠</span> Missing Keywords ({missingKeywords.length})
              </h4>
              {missingKeywords.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {missingKeywords.map((keyword, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center gap-1 text-xs px-3 py-1 rounded-full border bg-red-500/5 text-red-400 border-red-500/20 font-medium"
                    >
                      <span aria-hidden="true">×</span> {keyword}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground italic">
                  {matchedKeywords.length > 0 ? 'Amazing! No missing keywords found.' : 'List target skills in your profile to run keyword verification.'}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Suggestions Panel */}
        {activeTab === 'suggestions' && (
          <div
            id="panel-suggestions"
            role="tabpanel"
            aria-labelledby="tab-suggestions"
            className="space-y-6 animate-fade-in"
          >
            {suggestions.length > 0 ? (
              <div className="space-y-6">
                {/* High Priority suggestions */}
                {highPriority.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="text-xs font-semibold text-red-400 uppercase tracking-wider flex items-center gap-1.5">
                      🔴 High Priority ({highPriority.length})
                    </h4>
                    <ul className="space-y-2">
                      {highPriority.map((s, i) => (
                        <SuggestionItem key={i} suggestion={s} />
                      ))}
                    </ul>
                  </div>
                )}

                {/* Medium Priority suggestions */}
                {mediumPriority.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="text-xs font-semibold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                      🟡 Medium Priority ({mediumPriority.length})
                    </h4>
                    <ul className="space-y-2">
                      {mediumPriority.map((s, i) => (
                        <SuggestionItem key={i} suggestion={s} />
                      ))}
                    </ul>
                  </div>
                )}

                {/* Low Priority suggestions */}
                {lowPriority.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="text-xs font-semibold text-blue-400 uppercase tracking-wider flex items-center gap-1.5">
                      🔵 Low Priority ({lowPriority.length})
                    </h4>
                    <ul className="space-y-2">
                      {lowPriority.map((s, i) => (
                        <SuggestionItem key={i} suggestion={s} />
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-6">
                <span className="text-4xl" aria-hidden="true">🎉</span>
                <p className="text-sm font-semibold text-foreground mt-2">Excellent Resume Quality!</p>
                <p className="text-xs text-muted-foreground mt-1">No major suggestions found. Your resume is well optimized.</p>
              </div>
            )}
          </div>
        )}

        {/* Full Analysis Panel */}
        {activeTab === 'analysis' && hasAnalysisData && (
          <div
            id="panel-analysis"
            role="tabpanel"
            aria-labelledby="tab-analysis"
            className="animate-fade-in"
          >
            <FullAnalysisPanel
              rawText={rawText!}
              parsedContent={parsedContent!}
              fileSize={fileSize ?? null}
              atsScore={atsScore ?? null}
              fileName={fileName ?? 'Resume'}
            />
          </div>
        )}
      </div>
    </div>
  )
}

