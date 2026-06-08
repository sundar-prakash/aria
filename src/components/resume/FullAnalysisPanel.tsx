'use client'

import { useMemo, useState } from 'react'
import { cn } from '@/lib/utils/cn'
import type { ParsedResume } from '@/types/resume'
import { analyzeResume } from '@/lib/ai/resume-analyzer'
import DocumentSynopsis from './DocumentSynopsis'
import DataIdentification from './DataIdentification'
import LexicalAnalysis from './LexicalAnalysis'
import SemanticAnalysis from './SemanticAnalysis'
import { generateReportHtml } from './resumeReportTemplate'

interface FullAnalysisPanelProps {
  rawText: string
  parsedContent: ParsedResume
  fileSize: number | null
  atsScore: number | null
  fileName: string
}

type AnalysisTab = 'synopsis' | 'data' | 'lexical' | 'semantic'

const TABS: { id: AnalysisTab; label: string; icon: string }[] = [
  { id: 'synopsis', label: 'Document', icon: '📋' },
  { id: 'data', label: 'Data ID', icon: '🔍' },
  { id: 'lexical', label: 'Lexical', icon: '📝' },
  { id: 'semantic', label: 'Semantic', icon: '🧠' },
]

/**
 * Master panel rendering the 4-tabbed comprehensive resume analysis.
 * Computes all details client-side. Allows printing/downloading report.
 */
export default function FullAnalysisPanel({
  rawText,
  parsedContent,
  fileSize,
  atsScore,
  fileName,
}: FullAnalysisPanelProps): React.JSX.Element {
  const [activeTab, setActiveTab] = useState<AnalysisTab>('synopsis')

  const analysis = useMemo(
    () => analyzeResume(rawText, parsedContent, fileSize, atsScore),
    [rawText, parsedContent, fileSize, atsScore],
  )

  // Count total passes across all sections
  const allChecks = [
    ...Object.values(analysis.synopsis),
    ...Object.values(analysis.dataIdentification),
    ...Object.values(analysis.lexicalAnalysis),
    ...Object.values(analysis.semanticAnalysis),
  ]
  const totalPassed = allChecks.filter((c) => c.status === 'pass').length
  const totalChecks = allChecks.length

  /**
   * Generates and triggers the native browser print dialog for the resume report.
   */
  function handleDownload() {
    const printWindow = window.open('', '_blank')
    if (!printWindow) return

    const reportHtml = generateReportHtml(
      fileName,
      analysis,
      totalPassed,
      totalChecks,
      atsScore,
    )

    printWindow.document.write(reportHtml)
    printWindow.document.close()
    printWindow.focus()
    setTimeout(() => printWindow.print(), 500)
  }

  return (
    <div className="space-y-4">
      {/* Summary bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="glass-card p-4 text-center">
          <div className={cn(
            'text-2xl font-bold',
            totalPassed >= totalChecks * 0.7 ? 'text-emerald-400' :
            totalPassed >= totalChecks * 0.4 ? 'text-amber-400' : 'text-red-400',
          )}>
            {totalPassed}/{totalChecks}
          </div>
          <div className="text-[10px] text-muted-foreground uppercase tracking-wider mt-1">Checks Passed</div>
        </div>
        <div className="glass-card p-4 text-center">
          <div className={cn(
            'text-2xl font-bold',
            (atsScore ?? 0) >= 71 ? 'text-emerald-400' :
            (atsScore ?? 0) >= 41 ? 'text-amber-400' : 'text-red-400',
          )}>
            {atsScore ?? '—'}
          </div>
          <div className="text-[10px] text-muted-foreground uppercase tracking-wider mt-1">ATS Score</div>
        </div>
        <div className="glass-card p-4 text-center">
          <div className="text-2xl font-bold text-violet-400">
            {analysis.semanticAnalysis.hardSkills.skills.length}
          </div>
          <div className="text-[10px] text-muted-foreground uppercase tracking-wider mt-1">Hard Skills</div>
        </div>
        <div className="glass-card p-4 text-center">
          <div className="text-2xl font-bold text-cyan-400">
            {analysis.semanticAnalysis.softSkills.skills.length}
          </div>
          <div className="text-[10px] text-muted-foreground uppercase tracking-wider mt-1">Soft Skills</div>
        </div>
      </div>

      {/* Download button */}
      <button
        onClick={handleDownload}
        className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-primary/10 border border-primary/20 text-primary hover:bg-primary/20 transition-all text-sm font-semibold"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
        </svg>
        Download Full Analysis Report
      </button>

      {/* Tabs */}
      <div className="flex gap-1 p-1 rounded-xl bg-white/[0.03] border border-white/5" role="tablist">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              'flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-xs font-semibold transition-all',
              activeTab === tab.id
                ? 'bg-primary/15 text-primary shadow-sm'
                : 'text-muted-foreground hover:text-foreground hover:bg-white/5',
            )}
          >
            <span className="text-sm">{tab.icon}</span>
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab panels */}
      <div className="animate-fade-in">
        {activeTab === 'synopsis' && <DocumentSynopsis data={analysis.synopsis} />}
        {activeTab === 'data' && <DataIdentification data={analysis.dataIdentification} />}
        {activeTab === 'lexical' && <LexicalAnalysis data={analysis.lexicalAnalysis} />}
        {activeTab === 'semantic' && <SemanticAnalysis data={analysis.semanticAnalysis} />}
      </div>
    </div>
  )
}
