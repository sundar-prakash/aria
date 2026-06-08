'use client'

import React, { useState } from 'react'
import type { Resume } from '@/types/resume'
import { formatDate } from '@/lib/utils/formatting'
import { cn } from '@/lib/utils/cn'

interface ResumeCompareClientProps {
  resumes: Resume[]
  profileSkills: string[]
}

/**
 * Client page orchestrating side-by-side resume ATS and keyword comparison.
 */
export function ResumeCompareClient({ resumes, profileSkills }: ResumeCompareClientProps): React.JSX.Element {
  const [resumeIdA, setResumeIdA] = useState<string>('')
  const [resumeIdB, setResumeIdB] = useState<string>('')

  const resumeA = resumes.find((r) => r.id === resumeIdA)
  const resumeB = resumes.find((r) => r.id === resumeIdB)

  function calculateKeywords(resume: Resume | undefined) {
    if (!resume || !resume.parsed_content) return { matched: [] as string[], missing: [] as string[] }
    
    const parsedObj = resume.parsed_content as unknown as {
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

    const matched: string[] = []
    const missing: string[] = []

    profileSkills.forEach((skill) => {
      if (resumeTexts.includes(skill.toLowerCase())) {
        matched.push(skill)
      } else {
        missing.push(skill)
      }
    })

    return { matched, missing }
  }

  const kA = calculateKeywords(resumeA)
  const kB = calculateKeywords(resumeB)

  return (
    <div className="space-y-6">
      {/* Selection Header */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white/[0.01] border border-white/5 p-6 rounded-2xl">
        {/* Dropdown A */}
        <div className="space-y-2">
          <label htmlFor="resume-a-select" className="text-xs font-semibold text-muted-foreground uppercase">Base Resume (A)</label>
          <select
            id="resume-a-select"
            value={resumeIdA}
            onChange={(e) => setResumeIdA(e.target.value)}
            className="w-full bg-neutral-900 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-primary"
          >
            <option value="">-- Select Resume --</option>
            {resumes.map((r) => (
              <option key={r.id} value={r.id}>
                {r.file_name} ({formatDate(r.created_at)})
              </option>
            ))}
          </select>
        </div>

        {/* Dropdown B */}
        <div className="space-y-2">
          <label htmlFor="resume-b-select" className="text-xs font-semibold text-muted-foreground uppercase">Compare Resume (B)</label>
          <select
            id="resume-b-select"
            value={resumeIdB}
            onChange={(e) => setResumeIdB(e.target.value)}
            className="w-full bg-neutral-900 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-primary"
          >
            <option value="">-- Select Resume --</option>
            {resumes.filter((r) => r.id !== resumeIdA).map((r) => (
              <option key={r.id} value={r.id}>
                {r.file_name} ({formatDate(r.created_at)})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Delta Analytics Card */}
      {resumeA && resumeB && (
        <div className="glass-card p-6 border border-white/5 bg-gradient-to-r from-primary/5 via-transparent to-primary/5 rounded-2xl flex flex-col md:flex-row justify-around items-center gap-6 text-center">
          <div>
            <span className="text-xs text-muted-foreground uppercase font-bold">ATS Score Change</span>
            <div className="flex items-center justify-center gap-2 mt-1">
              <span className="text-xl text-muted-foreground">{resumeA.ats_score}%</span>
              <span className="text-muted-foreground">→</span>
              <span className="text-2xl font-black text-white">{resumeB.ats_score}%</span>
              {resumeA.ats_score !== null && resumeB.ats_score !== null && (
                <span className={cn(
                  'text-xs font-bold px-2 py-0.5 rounded-full ml-1',
                  resumeB.ats_score >= resumeA.ats_score
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    : 'bg-red-500/10 text-red-400 border border-red-500/20'
                )}>
                  {resumeB.ats_score >= resumeA.ats_score ? '+' : ''}
                  {resumeB.ats_score - resumeA.ats_score} pts
                </span>
              )}
            </div>
          </div>

          <div className="w-px h-10 bg-white/10 hidden md:block" />

          <div>
            <span className="text-xs text-muted-foreground uppercase font-bold">Keyword Improvement</span>
            <div className="flex items-center justify-center gap-2 mt-1">
              <span className="text-xl text-muted-foreground">{kA.matched.length} matched</span>
              <span className="text-muted-foreground">→</span>
              <span className="text-2xl font-black text-white">{kB.matched.length} matched</span>
              {kB.matched.length >= kA.matched.length ? (
                <span className="text-xs font-bold px-2 py-0.5 rounded-full ml-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  +{kB.matched.length - kA.matched.length} keywords
                </span>
              ) : (
                <span className="text-xs font-bold px-2 py-0.5 rounded-full ml-1 bg-red-500/10 text-red-400 border border-red-500/20">
                  {kB.matched.length - kA.matched.length} keywords
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Comparison Grid */}
      {resumeA && resumeB ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Resume A Column */}
          <div className="space-y-6">
            <div className="glass-card p-6 border border-white/5 space-y-4">
              <div className="border-b border-white/5 pb-3">
                <span className="text-xs font-bold text-muted-foreground uppercase">Resume A (Base)</span>
                <h3 className="text-lg font-bold text-white mt-1 truncate">{resumeA.file_name}</h3>
                <p className="text-xs text-muted-foreground">Uploaded {formatDate(resumeA.created_at)}</p>
              </div>

              {/* ATS Breakdown */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-foreground uppercase tracking-wider">ATS Score: {resumeA.ats_score}%</h4>
                <div className="space-y-1.5">
                  {resumeA.ats_breakdown && Object.entries(resumeA.ats_breakdown as unknown as Record<string, number>).map(([key, val]) => (
                    <div key={key} className="flex justify-between items-center text-xs">
                      <span className="capitalize text-muted-foreground">{key.replace('_', ' ')}</span>
                      <span className="font-semibold text-foreground">{val}/100</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Matched Keywords */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider">Matched Keywords ({kA.matched.length})</h4>
                <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto pr-1">
                  {kA.matched.length > 0 ? kA.matched.map((skill) => (
                    <span key={skill} className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/10">{skill}</span>
                  )) : (
                    <span className="text-xs text-muted-foreground italic">No keywords matched.</span>
                  )}
                </div>
              </div>

              {/* Missing Keywords */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider">Missing Keywords ({kA.missing.length})</h4>
                <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto pr-1">
                  {kA.missing.length > 0 ? kA.missing.map((skill) => (
                    <span key={skill} className="text-[10px] px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/10">{skill}</span>
                  )) : (
                    <span className="text-xs text-emerald-400 italic">No missing keywords!</span>
                  )}
                </div>
              </div>

              {/* Suggestions */}
              <div className="space-y-2 pt-2 border-t border-white/5">
                <h4 className="text-xs font-bold text-foreground uppercase tracking-wider">Improvement Suggestions</h4>
                <ul className="list-disc pl-4 text-xs text-muted-foreground space-y-1.5">
                  {(resumeA.ats_suggestions as unknown as string[])?.slice(0, 5).map((s, i) => (
                    <li key={i}>{s}</li>
                  )) || <li>No suggestions available.</li>}
                </ul>
              </div>
            </div>
          </div>

          {/* Resume B Column */}
          <div className="space-y-6">
            <div className="glass-card p-6 border border-white/5 space-y-4">
              <div className="border-b border-white/5 pb-3">
                <span className="text-xs font-bold text-primary uppercase">Resume B (Compare)</span>
                <h3 className="text-lg font-bold text-white mt-1 truncate">{resumeB.file_name}</h3>
                <p className="text-xs text-muted-foreground">Uploaded {formatDate(resumeB.created_at)}</p>
              </div>

              {/* ATS Breakdown */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-foreground uppercase tracking-wider">ATS Score: {resumeB.ats_score}%</h4>
                <div className="space-y-1.5">
                  {resumeB.ats_breakdown && Object.entries(resumeB.ats_breakdown as unknown as Record<string, number>).map(([key, val]) => (
                    <div key={key} className="flex justify-between items-center text-xs">
                      <span className="capitalize text-muted-foreground">{key.replace('_', ' ')}</span>
                      <span className="font-semibold text-foreground">{val}/100</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Matched Keywords */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider">Matched Keywords ({kB.matched.length})</h4>
                <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto pr-1">
                  {kB.matched.length > 0 ? kB.matched.map((skill) => (
                    <span key={skill} className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/10">{skill}</span>
                  )) : (
                    <span className="text-xs text-muted-foreground italic">No keywords matched.</span>
                  )}
                </div>
              </div>

              {/* Missing Keywords */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider">Missing Keywords ({kB.missing.length})</h4>
                <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto pr-1">
                  {kB.missing.length > 0 ? kB.missing.map((skill) => (
                    <span key={skill} className="text-[10px] px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/10">{skill}</span>
                  )) : (
                    <span className="text-xs text-emerald-400 italic">No missing keywords!</span>
                  )}
                </div>
              </div>

              {/* Suggestions */}
              <div className="space-y-2 pt-2 border-t border-white/5">
                <h4 className="text-xs font-bold text-foreground uppercase tracking-wider">Improvement Suggestions</h4>
                <ul className="list-disc pl-4 text-xs text-muted-foreground space-y-1.5">
                  {(resumeB.ats_suggestions as unknown as string[])?.slice(0, 5).map((s, i) => (
                    <li key={i}>{s}</li>
                  )) || <li>No suggestions available.</li>}
                </ul>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="glass-card p-12 text-center border border-white/5 text-muted-foreground text-sm">
          Please select two resumes above to compare their ATS scoring and profiles.
        </div>
      )}
    </div>
  )
}
