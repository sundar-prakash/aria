import type { ResumeAnalysis } from '@/types/resume-analysis'

function renderCheckItem(check: { label: string; status: string; value: string; detail: string }): string {
  const iconClass = check.status === 'pass' ? 'icon-pass' : check.status === 'warn' ? 'icon-warn' : 'icon-fail'
  const icon = check.status === 'pass' ? '✓' : check.status === 'warn' ? '!' : '✕'
  return `
    <div class="check-item">
      <div class="check-header">
        <div class="check-icon ${iconClass}">${icon}</div>
        <div class="check-label">${check.label}</div>
        <div class="check-value">${check.value}</div>
      </div>
      <div class="check-detail">${check.detail}</div>
    </div>
  `
}

function renderSection(title: string, data: Record<string, unknown>): string {
  const checks = Object.values(data) as { label: string; status: string; value: string; detail: string }[]
  return `
    <h2>${title}</h2>
    ${checks.map(renderCheckItem).join('')}
  `
}

function renderLexicalSection(data: {
  personalPronouns: { label: string; status: string; value: string; detail: string; found: string[] }
  numericizedData: { label: string; status: string; value: string; detail: string }
  vocabularyLevel: { label: string; status: string; value: string; detail: string; score: number }
  readingLevel: { label: string; status: string; value: string; detail: string; score: number }
  commonWords: { label: string; status: string; value: string; detail: string; words: { word: string; count: number }[] }
}): string {
  let html = '<h2>📝 Lexical Analysis</h2>'
  html += renderCheckItem(data.personalPronouns)
  html += renderCheckItem(data.numericizedData)
  html += renderCheckItem(data.vocabularyLevel)
  html += renderCheckItem(data.readingLevel)
  html += renderCheckItem(data.commonWords)
  if (data.commonWords.words.length > 0) {
    html += '<div class="skills-list">'
    data.commonWords.words.forEach((w) => {
      html += `<span class="skill-chip">${w.word} (×${w.count})</span>`
    })
    html += '</div>'
  }
  return html
}

function renderSemanticSection(data: {
  measurableAchievements: { label: string; status: string; value: string; detail: string; achievements: string[] }
  softSkills: { label: string; status: string; value: string; detail: string; skills: string[] }
  hardSkills: { label: string; status: string; value: string; detail: string; skills: string[] }
  skillsEfficiencyRatio: { label: string; status: string; value: string; detail: string; ratio: number }
}): string {
  let html = '<h2>🧠 Semantic Analysis</h2>'
  html += renderCheckItem(data.measurableAchievements)
  if (data.measurableAchievements.achievements.length > 0) {
    data.measurableAchievements.achievements.forEach((a) => {
      html += `<div class="achievement" style="margin-left: 32px;">→ ${a}</div>`
    })
  }
  html += renderCheckItem(data.softSkills)
  if (data.softSkills.skills.length > 0) {
    html += '<div class="skills-list">'
    data.softSkills.skills.forEach((s) => {
      html += `<span class="skill-chip skill-chip-cyan">${s}</span>`
    })
    html += '</div>'
  }
  html += renderCheckItem(data.hardSkills)
  if (data.hardSkills.skills.length > 0) {
    html += '<div class="skills-list">'
    data.hardSkills.skills.forEach((s) => {
      html += `<span class="skill-chip">${s}</span>`
    })
    html += '</div>'
  }
  html += renderCheckItem(data.skillsEfficiencyRatio)
  return html
}

/**
 * Generates the complete HTML string for the print-friendly resume analysis report.
 *
 * @param fileName - Name of the resume file
 * @param analysis - Computed ResumeAnalysis object
 * @param totalPassed - Total checks passed
 * @param totalChecks - Total check count
 * @param atsScore - ATS score (0-100)
 * @returns Fully formatted HTML document string
 */
export function generateReportHtml(
  fileName: string,
  analysis: ResumeAnalysis,
  totalPassed: number,
  totalChecks: number,
  atsScore: number | null,
): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Resume Analysis Report — ${fileName}</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          background: #0b0f19; color: #f1f5f9; padding: 40px; line-height: 1.6;
        }
        h1 { font-size: 24px; font-weight: 700; margin-bottom: 8px; }
        h2 { font-size: 16px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; margin: 32px 0 16px; color: #94a3b8; }
        h3 { font-size: 14px; font-weight: 600; margin-bottom: 4px; }
        .header { border-bottom: 1px solid #1e293b; padding-bottom: 16px; margin-bottom: 24px; }
        .subtitle { color: #64748b; font-size: 14px; }
        .score-badge { display: inline-block; padding: 4px 12px; border-radius: 9999px; font-size: 12px; font-weight: 700; margin-left: 8px; }
        .score-pass { background: #064e3b; color: #34d399; }
        .score-warn { background: #451a03; color: #fbbf24; }
        .score-fail { background: #450a0a; color: #f87171; }
        .check-item { padding: 12px 16px; border: 1px solid #1e293b; border-radius: 12px; margin-bottom: 8px; background: #0f172a; }
        .check-header { display: flex; align-items: center; gap: 12px; }
        .check-icon { width: 20px; height: 20px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 700; flex-shrink: 0; }
        .icon-pass { background: #064e3b; color: #34d399; border: 1px solid #065f46; }
        .icon-warn { background: #451a03; color: #fbbf24; border: 1px solid #78350f; }
        .icon-fail { background: #450a0a; color: #f87171; border: 1px solid #7f1d1d; }
        .check-label { font-size: 13px; font-weight: 500; flex: 1; }
        .check-value { font-size: 12px; font-weight: 600; color: #94a3b8; }
        .check-detail { font-size: 11px; color: #64748b; margin-top: 6px; padding-left: 32px; }
        .skills-list { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; padding-left: 32px; }
        .skill-chip { font-size: 10px; padding: 3px 10px; border-radius: 9999px; background: #1e1b4b; color: #a78bfa; border: 1px solid #312e81; }
        .skill-chip-cyan { background: #083344; color: #22d3ee; border: 1px solid #155e75; }
        .achievement { font-size: 11px; color: #94a3b8; background: #020617; padding: 8px 12px; border-radius: 8px; margin: 4px 0; border: 1px solid #1e293b; }
        .summary-bar { display: flex; gap: 16px; margin-bottom: 24px; }
        .summary-stat { background: #0f172a; border: 1px solid #1e293b; border-radius: 12px; padding: 16px; flex: 1; text-align: center; }
        .summary-stat .number { font-size: 28px; font-weight: 700; }
        .summary-stat .label { font-size: 11px; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; }
        @media print {
          body { background: white; color: black; padding: 20px; }
          .check-item { border-color: #e2e8f0; background: #f8fafc; }
          .check-detail, .check-value, .subtitle { color: #475569; }
          .summary-stat { border-color: #e2e8f0; background: #f1f5f9; }
          .skill-chip { background: #ede9fe; color: #5b21b6; border-color: #c4b5fd; }
          .skill-chip-cyan { background: #ecfeff; color: #0e7490; border-color: #a5f3fc; }
          .achievement { background: #f8fafc; border-color: #e2e8f0; color: #334155; }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>Resume Analysis Report</h1>
        <p class="subtitle">${fileName} — Generated on ${new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
      </div>
      <div class="summary-bar">
        <div class="summary-stat">
          <div class="number" style="color: ${totalPassed >= totalChecks * 0.7 ? '#34d399' : totalPassed >= totalChecks * 0.4 ? '#fbbf24' : '#f87171'}">${totalPassed}/${totalChecks}</div>
          <div class="label">Checks Passed</div>
        </div>
        <div class="summary-stat">
          <div class="number" style="color: ${(atsScore ?? 0) >= 71 ? '#34d399' : (atsScore ?? 0) >= 41 ? '#fbbf24' : '#f87171'}">${atsScore ?? '—'}</div>
          <div class="label">ATS Score</div>
        </div>
        <div class="summary-stat">
          <div class="number" style="color: #a78bfa">${analysis.semanticAnalysis.hardSkills.skills.length}</div>
          <div class="label">Hard Skills</div>
        </div>
        <div class="summary-stat">
          <div class="number" style="color: #22d3ee">${analysis.semanticAnalysis.softSkills.skills.length}</div>
          <div class="label">Soft Skills</div>
        </div>
      </div>

      ${renderSection('📋 Document Synopsis', analysis.synopsis as unknown as Record<string, unknown>)}
      ${renderSection('🔍 Data Identification', analysis.dataIdentification as unknown as Record<string, unknown>)}
      ${renderLexicalSection(analysis.lexicalAnalysis)}
      ${renderSemanticSection(analysis.semanticAnalysis)}
    </body>
    </html>
  `
}
