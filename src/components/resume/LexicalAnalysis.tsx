'use client'

import { cn } from '@/lib/utils/cn'
import type { LexicalAnalysis as LexicalAnalysisType } from '@/types/resume-analysis'
import AnalysisCheckItem from './AnalysisCheckItem'

interface LexicalAnalysisProps {
  data: LexicalAnalysisType
}

function ScoreGauge({ score, max = 10 }: { score: number; max?: number }) {
  const percent = (score / max) * 100
  const color =
    percent >= 60 ? 'bg-emerald-400' :
    percent >= 40 ? 'bg-amber-400' :
    'bg-red-400'

  return (
    <div className="flex items-center gap-3 mt-2">
      <div className="flex-1 h-2 rounded-full bg-white/5 overflow-hidden">
        <div
          className={cn('h-full rounded-full transition-all duration-700', color)}
          style={{ width: `${percent}%` }}
        />
      </div>
      <span className="text-xs font-bold text-foreground w-12 text-right">
        {score}/{max}
      </span>
    </div>
  )
}

/**
 * Lexical Analysis section — pronouns, numeric data, vocabulary, reading level, common words.
 */
export default function LexicalAnalysis({ data }: LexicalAnalysisProps): React.JSX.Element {
  const checks = [
    data.personalPronouns,
    data.numericizedData,
    data.vocabularyLevel,
    data.readingLevel,
    data.commonWords,
  ]

  const passCount = checks.filter((c) => c.status === 'pass').length

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-foreground uppercase tracking-wider flex items-center gap-2">
          <span className="text-lg">📝</span> Lexical Analysis
        </h3>
        <span className="text-xs font-semibold text-muted-foreground">
          {passCount}/{checks.length} passed
        </span>
      </div>
      <div className="space-y-2">
        {/* Personal Pronouns */}
        <AnalysisCheckItem {...data.personalPronouns}>
          {data.personalPronouns.found.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-1">
              {data.personalPronouns.found.map((p) => (
                <span
                  key={p}
                  className="text-[10px] px-2 py-0.5 rounded-full bg-red-500/10 text-red-400 border border-red-500/20 font-medium"
                >
                  {p}
                </span>
              ))}
            </div>
          )}
        </AnalysisCheckItem>

        {/* Numericized Data */}
        <AnalysisCheckItem {...data.numericizedData} />

        {/* Vocabulary Level with gauge */}
        <AnalysisCheckItem {...data.vocabularyLevel}>
          <ScoreGauge score={data.vocabularyLevel.score} />
        </AnalysisCheckItem>

        {/* Reading Level with gauge */}
        <AnalysisCheckItem {...data.readingLevel}>
          <ScoreGauge score={data.readingLevel.score} />
        </AnalysisCheckItem>

        {/* Common Words */}
        <AnalysisCheckItem {...data.commonWords}>
          {data.commonWords.words.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              {data.commonWords.words.map(({ word, count }) => (
                <span
                  key={word}
                  className="inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 font-medium"
                >
                  {word}
                  <span className="text-[9px] text-primary/60">×{count}</span>
                </span>
              ))}
            </div>
          )}
        </AnalysisCheckItem>
      </div>
    </div>
  )
}
