# ARIA Platform — Implementation Phases

> **Stack:** Next.js 14 · Supabase · Gemini BYOK · TypeScript  
> **Package Manager:** pnpm  
> **AI Persona:** ARIA (Adaptive Resume & Interview AI)

---

## Phase 1 — Foundation ✅ COMPLETED (Week 1–2)

> Goal: Working auth, onboarding flow, database schema, middleware, landing page.

### Setup & Infrastructure
- [x] Next.js 14 project scaffolded with App Router + TypeScript strict
- [x] pnpm as package manager
- [x] Tailwind CSS + shadcn/ui installed & configured
- [x] TanStack Query v5 + Zustand installed
- [x] React Hook Form + Zod installed
- [x] Vitest (unit) + Playwright (e2e) configured
- [x] `@supabase/supabase-js` + `@supabase/ssr` installed
- [x] Supabase shadcn components added
- [x] `.env.local` with Supabase credentials set

### Supabase & Database
- [x] Supabase browser client (singleton, SSR-safe)
- [x] Supabase server client (cookies-based, SSR-compatible)
- [x] Middleware auth guard (`src/middleware.ts`)
- [x] DB migrations: all 6 tables + analytics view + RLS policies + trigger
- [x] Rollback migration (`.down.sql`)

### Core Libraries
- [x] `src/lib/utils/cn.ts` — clsx + tailwind-merge
- [x] `src/lib/utils/formatting.ts` — date, number, score formatters
- [x] `src/lib/utils/validation.ts` — shared Zod schemas
- [x] `src/lib/errors.ts` — custom error classes
- [x] `src/lib/logger.ts` — Pino logger
- [x] `src/lib/encryption.ts` — AES-256-GCM
- [x] `src/constants/routes.ts`
- [x] `src/constants/models.ts`
- [x] `src/constants/prompts.ts`

### Auth Pages (SSR)
- [x] `/login` page (email/password + Google OAuth)
- [x] `/signup` page
- [x] `/forgot-password` page
- [x] `/auth/callback` route handler (OAuth code exchange)

### Onboarding Flow
- [x] Onboarding layout (SSR session check)
- [x] Step 1: Personal Details form
- [x] Step 2: Career Details form
- [x] Step 3: Gemini API Key form
- [x] Zustand onboarding store

### Landing Page
- [x] `/` landing page (SSR, ISR revalidate: 3600)
- [x] Hero section
- [x] How It Works section
- [x] Features section
- [x] FAQ section
- [x] CTA section
- [x] Footer

### Dashboard Shell
- [x] Dashboard layout (SSR auth guard)
- [x] Dashboard home (stub with profile data)

### Tests (Phase 1)
- [x] `cn.test.ts` — unit
- [x] `formatting.test.ts` — unit
- [x] `validation.test.ts` — unit
- [x] `errors.test.ts` — unit
- [x] `encryption.test.ts` — unit
- [x] `auth.spec.ts` — Playwright e2e
- [x] `onboarding.spec.ts` — Playwright e2e

---

## Phase 2 — Resume Intelligence (Week 3) ✅ COMPLETED

> Goal: Resume upload, PDF parsing, ATS scoring, resume management page.

- [x] Resume upload API route (PDF only, 5MB, magic bytes)
- [x] PDF text extraction (`pdf-parse`)
- [x] Gemini resume parser (structured JSON)
- [x] ATS scoring algorithm + Gemini ATS prompt
- [x] ATS score UI: `ATSScoreRing`, `ATSFeedbackPanel`, `ResumeSuggestions`
- [x] Resume management page
- [x] Unit tests: `ats-calculator.test.ts`, `resume-parser.test.ts`
- [x] Integration test: `/api/ai/ats-check`

---

## Phase 3 — Interview Engine (Week 4–5) ✅ COMPLETED

> Goal: Full live interview experience with TTS + STT + anti-cheat.

- [x] Interview creation flow (role, type, difficulty)
- [x] Gemini question generation (pre-generate all N questions)
- [x] Preflight check component (camera, mic, screen share)
- [x] Interview room UI (full-screen, locked)
- [x] ARIA TTS (Gemini TTS + browser SpeechSynthesis fallback)
- [x] Web Speech API STT (live transcript)
- [x] Per-answer Gemini scoring
- [x] Anti-cheat monitor (tab switch, fullscreen, copy/paste)
- [x] Interview state machine (`useInterview` hook)
- [x] Unit tests: all hooks
- [x] Integration tests: interview API routes

---

## Phase 4 — Recording & Feedback (Week 6) ✅ COMPLETED

> Goal: Session recording, post-interview feedback, transcript viewer.

- [x] MediaRecorder integration (screen + webcam, 10s chunks)
- [x] Progressive chunk upload to Supabase Storage
- [x] Post-interview feedback generation (Gemini PRO streaming)
- [x] Feedback report page
- [x] Recording playback (signed URL, 1h expiry)
- [x] Transcript viewer (full Q&A with per-question scores)
- [x] Anti-cheat events shown in report

---

## Phase 5 — Analytics & Polish (Week 7–8) ✅ COMPLETED

> Goal: Dashboard analytics, settings, performance audit, E2E test suite.

- [x] Dashboard stats cards
- [x] Score trend line chart (Recharts, lazy-loaded)
- [x] Radar chart (4 dimensions)
- [x] Interview history table (paginated, filterable)
- [x] Analytics deep dive page (by-role, by-type, time series)
- [x] Settings page (profile edit, API key rotation)
- [x] PWA manifest
- [x] Lighthouse ≥ 90 landing, ≥ 80 dashboard
- [x] Accessibility audit
- [x] Full Playwright E2E suite

---

## Phase 6 — Future Features ✅ COMPLETED
- [x] Face detection (TensorFlow.js)
- [x] Multiple faces detection → anti-cheat critical event
- [x] Resume version comparison
- [x] Interview question bank browser
- [x] Share interview results (public link)
- [x] Team plan (recruiters)
- [x] Stripe billing (SaaS tier + BYOK)

---

*ARIA Platform v1.0.0 | Start with Phase 1.*
