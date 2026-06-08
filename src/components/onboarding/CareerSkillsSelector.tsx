'use client'

import React from 'react'
import { cn } from '@/lib/utils/cn'

const POPULAR_SKILLS = [
  'JavaScript', 'TypeScript', 'React', 'Node.js', 'Python', 'Java', 'SQL',
  'Data Structures', 'System Design', 'Git', 'Docker', 'AWS', 'Machine Learning',
  'Communication', 'Leadership', 'Problem Solving',
]

interface CareerSkillsSelectorProps {
  selectedSkills: string[]
  toggleSkill: (skill: string) => void
  customSkill: string
  setCustomSkill: (val: string) => void
  addCustomSkill: () => void
  error?: string
}

/**
 * Chip selection group for selecting popular technical skills
 * or entering custom ones.
 */
export function CareerSkillsSelector({
  selectedSkills,
  toggleSkill,
  customSkill,
  setCustomSkill,
  addCustomSkill,
  error,
}: CareerSkillsSelectorProps): React.JSX.Element {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      addCustomSkill()
    }
  }

  return (
    <div>
      <p className="block text-sm font-medium text-foreground mb-2">
        Skills <span className="text-destructive" aria-hidden="true">*</span>
        <span className="text-muted-foreground text-xs ml-2">({selectedSkills.length} selected)</span>
      </p>
      <div className="flex flex-wrap gap-2 mb-3" role="group" aria-label="Select your skills">
        {POPULAR_SKILLS.map((skill) => (
          <button
            key={skill}
            type="button"
            onClick={() => toggleSkill(skill)}
            aria-pressed={selectedSkills.includes(skill)}
            className={cn(
              'px-3 py-1.5 rounded-full text-xs font-medium transition-all',
              selectedSkills.includes(skill)
                ? 'bg-primary text-white border border-primary'
                : 'bg-white/5 text-muted-foreground border border-white/10 hover:bg-white/10',
            )}
          >
            {skill}
          </button>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          type="text"
          value={customSkill}
          onChange={(e) => setCustomSkill(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Add custom skill…"
          aria-label="Custom skill input"
          className="flex-1 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all"
        />
        <button
          type="button"
          onClick={addCustomSkill}
          className="px-4 py-2 rounded-xl bg-white/10 text-sm text-foreground hover:bg-white/20 transition-all"
        >
          Add
        </button>
      </div>
      {error && <p role="alert" className="mt-1.5 text-xs text-destructive">{error}</p>}
    </div>
  )
}
