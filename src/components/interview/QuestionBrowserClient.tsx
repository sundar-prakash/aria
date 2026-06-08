'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import type { BankQuestion } from '@/constants/questions'
import { cn } from '@/lib/utils/cn'

interface QuestionBrowserClientProps {
  questions: BankQuestion[]
}

/**
 * Interactive search/filter panel for question bank practice runs.
 */
export function QuestionBrowserClient({ questions }: QuestionBrowserClientProps): React.JSX.Element {
  const router = useRouter()
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all')
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [isLaunching, setIsLaunching] = useState(false)

  const filtered = questions.filter((q) => {
    const matchesSearch = q.text.toLowerCase().includes(search.toLowerCase())
    const matchesCategory = selectedCategory === 'all' || q.category === selectedCategory
    const matchesDifficulty = selectedDifficulty === 'all' || q.difficulty === selectedDifficulty
    return matchesSearch && matchesCategory && matchesDifficulty
  })

  function toggleSelect(id: string) {
    const next = new Set(selectedIds)
    if (next.has(id)) {
      next.delete(id)
    } else {
      if (next.size >= 10) {
        toast.error('You can select a maximum of 10 questions for a custom practice session.')
        return
      }
      next.add(id)
    }
    setSelectedIds(next)
  }

  async function startPractice() {
    if (selectedIds.size < 3) {
      toast.error('Please select at least 3 questions to start a custom practice run.')
      return
    }

    setIsLaunching(true)
    try {
      const selectedQuestions = questions.filter((q) => selectedIds.has(q.id))
      const res = await fetch('/api/interviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          target_role: 'Custom Practice Run',
          interview_type: 'mixed',
          difficulty: 'mid',
          total_questions: selectedQuestions.length,
          customQuestions: selectedQuestions.map((q) => q.text),
        }),
      })

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}))
        throw new Error(errData.error || 'Failed to start custom practice')
      }

      const { interviewId } = await res.json()
      toast.success('Simulation session created!')
      router.push(`/interview/${interviewId}/setup`)
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Error starting custom practice simulation.'
      toast.error(message)
      setIsLaunching(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Search & Filter Controls */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-white/[0.01] border border-white/5 p-4 rounded-2xl">
        <input
          type="text"
          placeholder="Search question text..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="bg-neutral-900 border border-white/10 rounded-xl px-4 py-2 text-sm text-foreground focus:outline-none focus:border-primary w-full"
        />

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="bg-neutral-900 border border-white/10 rounded-xl px-4 py-2 text-sm text-foreground focus:outline-none focus:border-primary w-full"
        >
          <option value="all">All Categories</option>
          <option value="frontend">Front-End</option>
          <option value="backend">Back-End</option>
          <option value="fullstack">Full-Stack</option>
          <option value="system-design">System Design</option>
          <option value="behavioral">Behavioral</option>
        </select>

        <select
          value={selectedDifficulty}
          onChange={(e) => setSelectedDifficulty(e.target.value)}
          className="bg-neutral-900 border border-white/10 rounded-xl px-4 py-2 text-sm text-foreground focus:outline-none focus:border-primary w-full"
        >
          <option value="all">All Difficulties</option>
          <option value="junior">Junior</option>
          <option value="mid">Mid</option>
          <option value="senior">Senior</option>
        </select>
      </div>

      {/* Floating Selection summary indicator */}
      {selectedIds.size > 0 && (
        <div className="glass-card p-4 border border-primary/20 bg-primary/5 rounded-2xl flex justify-between items-center animate-fade-in">
          <span className="text-xs text-primary font-bold">
            {selectedIds.size} {selectedIds.size === 1 ? 'question' : 'questions'} selected (min 3, max 10)
          </span>
          <button
            onClick={startPractice}
            disabled={isLaunching || selectedIds.size < 3}
            className="px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-primary hover:bg-primary-hover disabled:bg-neutral-800 disabled:text-muted-foreground transition-all shadow-lg shadow-primary/25 flex items-center gap-2"
          >
            {isLaunching ? 'Preparing...' : 'Start Custom Practice Run →'}
          </button>
        </div>
      )}

      {/* Questions list */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((q) => {
          const isSelected = selectedIds.has(q.id)
          return (
            <div
              key={q.id}
              onClick={() => toggleSelect(q.id)}
              className={cn(
                'glass-card p-5 border cursor-pointer select-none transition-all flex justify-between items-start gap-4 hover:border-white/10',
                isSelected
                  ? 'border-primary bg-primary/[0.02] shadow-[0_0_15px_rgba(244,63,94,0.05)]'
                  : 'border-white/5 bg-white/[0.005]'
              )}
            >
              <div className="space-y-2.5">
                <div className="flex flex-wrap gap-2">
                  <span className="text-[9px] font-bold uppercase tracking-wider bg-white/5 px-2 py-0.5 rounded border border-white/5 text-muted-foreground">
                    {q.category}
                  </span>
                  <span className={cn(
                    'text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border',
                    q.difficulty === 'senior'
                      ? 'bg-red-500/10 border-red-500/20 text-red-400'
                      : q.difficulty === 'mid'
                        ? 'bg-amber-500/10 border-amber-500/20 text-amber-400'
                        : 'bg-blue-500/10 border-blue-500/20 text-blue-400'
                  )}>
                    {q.difficulty}
                  </span>
                </div>
                <p className="text-sm font-medium text-white leading-relaxed">{q.text}</p>
              </div>

              <div className="flex-shrink-0 pt-1">
                <div className={cn(
                  'w-5 h-5 rounded-md border flex items-center justify-center transition-all',
                  isSelected
                    ? 'bg-primary border-primary text-white'
                    : 'border-white/20 bg-transparent'
                )}>
                  {isSelected && <span className="text-xs">✓</span>}
                </div>
              </div>
            </div>
          )
        })}

        {filtered.length === 0 && (
          <div className="col-span-full py-12 text-center text-muted-foreground text-sm glass-card border border-white/5">
            No practice questions match the selected search or filters.
          </div>
        )}
      </div>
    </div>
  )
}
