# ARIA Platform — Claude Rules File
# AI Resume & Interview Assistant | Next.js + Supabase + Gemini BYOK

> **This file is law.** Read it fully before writing a single line of code.  
> Every new prompt in this project starts here.

---

## 0. PROJECT IDENTITY

| Key | Value |
|-----|-------|
| **App Name** | ARIA — AI Resume & Interview Assistant |
| **AI Persona** | ARIA (the interviewer bot) |
| **Stack** | Next.js 14 (App Router) · Supabase · Gemini BYOK · TypeScript |
| **Styling** | Tailwind CSS · shadcn/ui |
| **State** | TanStack Query v5 · Zustand (client) |
| **Forms** | React Hook Form + Zod |
| **Charts** | Recharts |
| **Testing** | Vitest (unit) · Playwright (e2e) |
| **Package Mgr** | pnpm |

---

## 1. CRITICAL COMMANDS — ALWAYS USE THESE

```bash
# ✅ Type check (NEVER use pnpm build just to check types)
npx tsc --noEmit

# ✅ Lint with auto-fix
pnpm lint --fix

# ✅ Format
pnpm format

# ✅ Dev server
pnpm dev

# ✅ Generate Supabase types (run after every migration)
npx supabase gen types typescript --local > src/types/supabase.ts

# ✅ Apply migrations
npx supabase db push

# ✅ Reset local DB (dev only)
npx supabase db reset

# ✅ Run unit tests
pnpm test

# ✅ Run unit tests with coverage
pnpm test:coverage

# ✅ Run e2e tests
pnpm test:e2e

# ✅ Build (only for final production check)
pnpm build

# ✅ Supabase local start
npx supabase start

# ✅ Check bundle size
npx @next/bundle-analyzer
```

---

## 2. NEVER DO — ABSOLUTE PROHIBITIONS

```
❌ Never use TypeScript `any` — use `unknown` then narrow, or proper types
❌ Never duplicate functions — search existing /src/lib/utils before writing new ones
❌ Never skip Zod validation on any form, API route, or user input
❌ Never hardcode secrets, API keys, or env vars in source code
❌ Never use React useEffect for data fetching — use TanStack Query
❌ Never use alert() / confirm() — use Sonner toast or shadcn Dialog
❌ Never skip loading state — every async operation needs a skeleton/spinner
❌ Never skip error state — every async op needs an error boundary or inline error
❌ Never use <img> — always use Next.js <Image> with proper sizes
❌ Never use <a href> for internal routes — always use Next.js <Link>
❌ Never write raw SQL strings in components — use Supabase client or RPC
❌ Never call Gemini API from client side — always via /api/* route handlers
❌ Never store Gemini API key unencrypted in the DB — always AES-256 encrypt
❌ Never use console.log in production code — use the /src/lib/logger.ts wrapper
❌ Never repeat the same Gemini prompt string in multiple files — use /src/constants/prompts.ts
❌ Never skip accessibility attributes (aria-*, role, alt, label)
❌ Never use default export for utility functions — named exports only
❌ Never mutate state directly — always immutable patterns
❌ Never use px for font sizes — use rem/Tailwind text-* classes
❌ Never create a component > 250 lines — split it
❌ Never create a function > 50 lines — split it
❌ Never skip JSDoc on exported functions and hooks
❌ Never use Math.random() for IDs — use crypto.randomUUID()
❌ Never skip RLS (Row Level Security) on any Supabase table
❌ Never trust client-sent user IDs — always derive from Supabase session server-side
❌ Never use pnpm build to check for TypeScript errors — use npx tsc --noEmit
❌ Never install a library without checking if functionality already exists in the codebase
❌ Never write a migration without a corresponding rollback
```

---

## 3. ALWAYS DO — MANDATORY PRACTICES

```
✅ Run `npx tsc --noEmit` after every code change session
✅ Write Zod schema FIRST, then derive TypeScript types with z.infer<>
✅ Check /src/lib/ and /src/hooks/ before writing any new utility
✅ Add JSDoc to every exported function and hook
✅ Handle loading, error, and empty states for every data fetch
✅ Use React.Suspense + loading.tsx for all server components
✅ Use error.tsx for all route-level error boundaries
✅ Write unit test alongside every utility function (same file .test.ts)
✅ Write integration test for every API route
✅ Encrypt sensitive fields before writing to Supabase
✅ Use Supabase RLS policies for every table (never rely on app-level auth alone)
✅ Use streaming for all Gemini responses > 200 tokens
✅ Cache Gemini responses where appropriate (resume parsing, ATS) in Supabase
✅ Use React.memo() and useMemo() deliberately — profile first, optimize second
✅ Always specify width/height or layout on Next.js Images
✅ Add Suspense boundaries around dynamic imports
✅ Use next/dynamic for heavy components (video room, charts, PDF viewer)
✅ Follow the file naming: kebab-case for files, PascalCase for components
✅ Export one primary thing per file
✅ Add skeleton loaders matching the exact layout of the real content
✅ Validate server action inputs with Zod before any DB operation
✅ Log every anti-cheat event to the anti_cheat_events table
✅ Test across: Chrome, Firefox, Safari (webkit)
✅ Test on: 1080p desktop, 768px tablet, 375px mobile
```

---

## 4. FILE & FOLDER STRUCTURE

```
src/
├── app/                          # Next.js App Router
│   ├── (auth)/                   # Route group: unauthenticated
│   │   ├── login/page.tsx
│   │   ├── signup/page.tsx
│   │   └── forgot-password/page.tsx
│   ├── (onboarding)/             # Route group: post-signup flow
│   │   ├── layout.tsx
│   │   ├── profile/page.tsx      # Step 1: personal details
│   │   ├── resume/page.tsx       # Step 2: resume upload
│   │   └── gemini/page.tsx       # Step 3: API key setup
│   ├── (dashboard)/              # Route group: authenticated app
│   │   ├── layout.tsx
│   │   ├── page.tsx              # Dashboard home / analytics overview
│   │   ├── interviews/
│   │   │   ├── page.tsx          # Interview history
│   │   │   └── [id]/page.tsx     # Single interview report
│   │   ├── analytics/page.tsx    # Deep analytics with charts
│   │   ├── resume/page.tsx       # Resume manager
│   │   └── settings/page.tsx     # Profile + API key
│   ├── (interview)/              # Route group: live interview
│   │   ├── [id]/
│   │   │   ├── setup/page.tsx    # Pre-interview check
│   │   │   ├── session/page.tsx  # Live interview room
│   │   │   └── feedback/page.tsx # Post-interview report
│   ├── api/                      # Route handlers (server-side only)
│   │   ├── ai/
│   │   │   ├── parse-resume/route.ts
│   │   │   ├── ats-check/route.ts
│   │   │   ├── generate-questions/route.ts
│   │   │   ├── analyze-answer/route.ts
│   │   │   ├── generate-feedback/route.ts
│   │   │   └── tts/route.ts      # Text-to-speech via Gemini
│   │   ├── interviews/
│   │   │   ├── route.ts          # POST create interview
│   │   │   └── [id]/route.ts     # GET/PATCH/DELETE
│   │   ├── resumes/
│   │   │   └── route.ts
│   │   └── webhooks/
│   │       └── supabase/route.ts
│   ├── layout.tsx                # Root layout
│   ├── page.tsx                  # Landing page
│   ├── loading.tsx
│   ├── error.tsx
│   └── not-found.tsx
│
├── components/
│   ├── ui/                       # shadcn/ui primitives (DO NOT MODIFY)
│   ├── interview/
│   │   ├── InterviewRoom.tsx     # Main interview orchestrator
│   │   ├── QuestionDisplay.tsx   # Shows current question text
│   │   ├── VoiceRecorder.tsx     # Mic recording + STT
│   │   ├── ARIAAvatar.tsx        # ARIA's animated avatar/waveform
│   │   ├── VideoFeed.tsx         # Webcam display
│   │   ├── AntiCheatMonitor.tsx  # Tab/fullscreen/face detection
│   │   ├── ProgressTracker.tsx   # Q1/10 progress bar
│   │   ├── TranscriptPane.tsx    # Live transcript display
│   │   └── PreflightCheck.tsx    # Camera/mic/screen check
│   ├── resume/
│   │   ├── ResumeUpload.tsx
│   │   ├── ATSScoreRing.tsx
│   │   ├── ATSFeedbackPanel.tsx
│   │   └── ResumeSuggestions.tsx
│   ├── dashboard/
│   │   ├── StatsCards.tsx
│   │   ├── InterviewHistoryTable.tsx
│   │   ├── PerformanceRadar.tsx
│   │   ├── ScoreTrendLine.tsx
│   │   ├── CategoryBarChart.tsx
│   │   └── WeeklyHeatmap.tsx
│   ├── onboarding/
│   │   ├── StepIndicator.tsx
│   │   ├── PersonalDetailsForm.tsx
│   │   ├── CareerDetailsForm.tsx
│   │   └── ApiKeyForm.tsx
│   ├── landing/
│   │   ├── Hero.tsx
│   │   ├── Features.tsx
│   │   ├── HowItWorks.tsx
│   │   ├── Testimonials.tsx
│   │   └── CTA.tsx
│   └── shared/
│       ├── ErrorBoundary.tsx
│       ├── SkeletonCard.tsx
│       ├── EmptyState.tsx
│       ├── ConfirmDialog.tsx
│       └── ProtectedRoute.tsx
│
├── lib/
│   ├── supabase/
│   │   ├── client.ts             # Browser Supabase client (singleton)
│   │   ├── server.ts             # Server-side Supabase client
│   │   ├── middleware.ts         # Auth middleware helpers
│   │   └── queries/             # Reusable DB query functions
│   │       ├── profiles.ts
│   │       ├── interviews.ts
│   │       ├── resumes.ts
│   │       └── analytics.ts
│   ├── gemini/
│   │   ├── client.ts             # Factory: creates client from encrypted key
│   │   ├── models.ts             # Model name constants + selection logic
│   │   ├── stream.ts             # Streaming response helpers
│   │   └── token-counter.ts     # Estimate & track token usage
│   ├── ai/
│   │   ├── resume-parser.ts      # PDF → structured JSON
│   │   ├── ats-calculator.ts     # ATS scoring algorithm
│   │   ├── question-generator.ts # Generate interview questions
│   │   ├── answer-analyzer.ts    # Score individual answers
│   │   └── feedback-generator.ts # Full post-interview analysis
│   ├── media/
│   │   ├── recorder.ts           # MediaRecorder wrapper
│   │   ├── screen-capture.ts     # getDisplayMedia wrapper
│   │   ├── speech-to-text.ts     # Web Speech API wrapper
│   │   └── upload.ts             # Supabase storage upload with retry
│   ├── encryption.ts             # AES-256 for Gemini API keys
│   ├── logger.ts                 # Pino-based logger (noop in test)
│   ├── errors.ts                 # Custom error classes
│   └── utils/
│       ├── formatting.ts         # Date, number, score formatters
│       ├── validation.ts         # Shared Zod schemas
│       └── cn.ts                 # clsx + tailwind-merge helper
│
├── hooks/
│   ├── useInterview.ts           # Interview state machine
│   ├── useVoiceRecorder.ts       # Mic + STT hook
│   ├── useAntiCheat.ts           # Tab/fullscreen/face monitoring
│   ├── useMediaRecorder.ts       # Combined screen+audio recording
│   ├── useRealtimeTranscript.ts  # Supabase realtime transcript sync
│   ├── useARIA.ts                # ARIA TTS + question flow
│   ├── useResume.ts              # Resume upload + ATS state
│   └── useAuth.ts                # Supabase auth state
│
├── stores/
│   ├── interview.store.ts        # Zustand: live interview state
│   ├── user.store.ts             # Zustand: profile cache
│   └── onboarding.store.ts       # Zustand: multi-step form state
│
├── constants/
│   ├── prompts.ts                # ALL Gemini prompts (single source of truth)
│   ├── models.ts                 # Gemini model names + use-case mapping
│   ├── routes.ts                 # All route strings
│   ├── interview.ts              # Interview config constants
│   └── ats.ts                    # ATS scoring weights & keywords
│
├── types/
│   ├── supabase.ts               # Auto-generated by Supabase CLI
│   ├── interview.ts              # Interview domain types
│   ├── resume.ts                 # Resume & ATS types
│   ├── user.ts                   # User profile types
│   └── ai.ts                     # Gemini response types
│
├── middleware.ts                 # Next.js middleware (auth guard)
└── instrumentation.ts            # OpenTelemetry / monitoring
```

---

## 5. GEMINI MODEL SELECTION — USE THE RIGHT MODEL

```typescript
// src/constants/models.ts — ALWAYS import from here, never hardcode model strings

export const GEMINI_MODELS = {
  // Fast, cheap: simple classification, suggestions, short tasks
  FLASH: 'gemini-1.5-flash',

  // Balanced: resume parsing, ATS, STT transcription assist
  FLASH_8B: 'gemini-1.5-flash-8b',

  // Powerful: question generation, answer scoring, feedback reports
  PRO: 'gemini-1.5-pro',

  // Audio native: TTS output (when using Gemini TTS)
  FLASH_TTS: 'gemini-2.5-flash-preview-tts',
} as const;

// USE CASE → MODEL MAPPING
// ┌─────────────────────────────────┬──────────────────┬────────────────────┐
// │ Use Case                        │ Model            │ Reason             │
// ├─────────────────────────────────┼──────────────────┼────────────────────┤
// │ Resume PDF parsing              │ FLASH            │ Speed + cost       │
// │ ATS score calculation           │ FLASH            │ Deterministic task │
// │ ATS suggestions                 │ FLASH            │ Short output       │
// │ Interview question generation   │ PRO              │ Quality matters    │
// │ Answer scoring (per question)   │ PRO              │ Nuance needed      │
// │ Post-interview full feedback    │ PRO              │ Long reasoning     │
// │ ARIA TTS voice output           │ FLASH_TTS        │ Audio native       │
// │ Quick onboarding suggestions    │ FLASH_8B         │ Very fast          │
// └─────────────────────────────────┴──────────────────┴────────────────────┘
```

---

## 6. TOKEN OPTIMIZATION RULES

```typescript
// ✅ Always estimate tokens before calling — abort if over budget
// ✅ Use streaming for responses > 200 tokens
// ✅ Cache resume parse + ATS results in DB (never re-parse same resume)
// ✅ Compress conversation history: keep last 3 Q&A pairs only
// ✅ Use system prompts efficiently — don't repeat user context in every turn
// ✅ Strip whitespace from resume text before sending
// ✅ Use max_output_tokens appropriate to task:
//     - ATS suggestions: 800
//     - Single question generation: 300
//     - Answer scoring: 500
//     - Full feedback report: 3000
// ✅ Store token usage per interview in interviews.gemini_tokens_used
// ✅ Warn user when approaching their Gemini quota

// Token budget constants
export const TOKEN_BUDGETS = {
  RESUME_PARSE: { input: 8000, output: 1500 },
  ATS_CHECK: { input: 6000, output: 800 },
  QUESTION_GEN: { input: 3000, output: 1500 },
  ANSWER_SCORE: { input: 2000, output: 500 },
  FULL_FEEDBACK: { input: 12000, output: 3000 },
} as const;
```

---

## 7. SUPABASE PATTERNS

### 7.1 Client Creation
```typescript
// BROWSER (client components) — /src/lib/supabase/client.ts
import { createBrowserClient } from '@supabase/ssr';
let client: ReturnType<typeof createBrowserClient> | null = null;
export function getSupabaseBrowserClient() {
  if (!client) client = createBrowserClient(/* env vars */);
  return client; // Singleton — never create multiple instances
}

// SERVER (server components, route handlers, server actions)
import { createServerClient } from '@supabase/ssr';
// Always pass cookies() from next/headers
```

### 7.2 Query Pattern (always in /src/lib/supabase/queries/)
```typescript
// ✅ Good — named export, typed, single responsibility
export async function getInterviewById(
  supabase: SupabaseClient,
  interviewId: string,
  userId: string,
): Promise<Interview | null> {
  const { data, error } = await supabase
    .from('interviews')
    .select(`*, interview_questions(*), interview_feedback(*)`)
    .eq('id', interviewId)
    .eq('user_id', userId) // ALWAYS filter by user_id server-side
    .single();

  if (error) throw new DatabaseError(error.message, { cause: error });
  return data;
}

// ❌ Bad — inline query in component, no userId filter
const { data } = await supabase.from('interviews').eq('id', id).single();
```

### 7.3 RLS Policy Convention
```sql
-- Every table MUST have these at minimum:
-- 1. Users can only SELECT their own rows
-- 2. Users can only INSERT rows where user_id = auth.uid()
-- 3. Users can only UPDATE/DELETE their own rows
-- Never skip RLS. Never disable RLS without a written comment explaining why.
```

### 7.4 Migrations
```
supabase/migrations/
  YYYYMMDDHHMMSS_descriptive_name.sql    -- forward migration
  YYYYMMDDHHMMSS_descriptive_name.down.sql  -- rollback (optional but preferred)
```

---

## 8. VALIDATION PATTERNS

```typescript
// ALWAYS define schema first, derive type from it
// src/lib/utils/validation.ts or co-located in feature folder

import { z } from 'zod';

// ✅ Good: schema → type
export const OnboardingProfileSchema = z.object({
  full_name: z.string().min(2).max(100),
  age: z.number().int().min(16).max(99),
  gender: z.enum(['male', 'female', 'non_binary', 'prefer_not_to_say']),
  phone: z.string().regex(/^\+?[1-9]\d{9,14}$/).optional(),
  target_role: z.string().min(2).max(100),
  experience_level: z.enum(['intern', 'fresher', 'junior', 'mid', 'senior']),
  college_status: z.enum(['studying', 'graduated']),
  college_year: z.enum(['1st', '2nd', '3rd', '4th', 'NA']).optional(),
  graduation_year: z.number().int().min(2000).max(2035).optional(),
});

export type OnboardingProfile = z.infer<typeof OnboardingProfileSchema>;

// API route: always validate request body
export async function POST(req: Request) {
  const body = await req.json();
  const parsed = OnboardingProfileSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  // use parsed.data — fully typed and validated
}
```

---

## 9. ERROR HANDLING PATTERNS

```typescript
// src/lib/errors.ts — custom error classes

export class ARIAError extends Error {
  constructor(message: string, public readonly code: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'ARIAError';
  }
}

export class DatabaseError extends ARIAError {
  constructor(message: string, options?: ErrorOptions) {
    super(message, 'DATABASE_ERROR', options);
  }
}

export class GeminiError extends ARIAError {
  constructor(message: string, options?: ErrorOptions) {
    super(message, 'GEMINI_ERROR', options);
  }
}

export class AuthError extends ARIAError {
  constructor(message: string, options?: ErrorOptions) {
    super(message, 'AUTH_ERROR', options);
  }
}

// API Route error response helper
export function errorResponse(error: unknown, fallbackStatus = 500) {
  if (error instanceof ARIAError) {
    const status = error.code === 'AUTH_ERROR' ? 401 : 
                   error.code === 'DATABASE_ERROR' ? 500 : 400;
    return Response.json({ error: error.message, code: error.code }, { status });
  }
  logger.error('Unexpected error', { error });
  return Response.json({ error: 'Internal server error' }, { status: fallbackStatus });
}
```

---

## 10. ANTI-CHEAT SYSTEM RULES

```typescript
// src/hooks/useAntiCheat.ts — covers ALL of these events

const ANTI_CHEAT_EVENTS = {
  TAB_SWITCH: 'tab_switch',           // document.visibilitychange
  FULLSCREEN_EXIT: 'fullscreen_exit', // fullscreenchange
  COPY_PASTE: 'copy_paste',           // keydown Ctrl+C / Ctrl+V
  SCREENSHOT: 'screenshot',           // keydown PrintScreen
  DUAL_DISPLAY: 'dual_display',       // screen.availWidth >> window.screen.width (heuristic)
  FACE_NOT_DETECTED: 'face_not_detected', // no face in webcam frame
  MULTIPLE_FACES: 'multiple_faces',   // > 1 face detected
} as const;

// Rules:
// 1. First offense: warn toast overlay (non-dismissable for 5s)
// 2. Second offense of same type: prominent warning banner
// 3. Third offense: interview auto-pauses, confirmation required to resume
// 4. All events logged to anti_cheat_events with timestamp
// 5. Shown in interview feedback report
// 6. Fullscreen MUST be re-entered before answers are accepted
// 7. Tab switch pauses audio recording + ARIA stops listening
```

---

## 11. RECORDING & MEDIA RULES

```typescript
// Recording strategy:
// 1. Screen share + audio: MediaRecorder with getDisplayMedia
// 2. Webcam: separate MediaStream (NOT the screen share stream)
// 3. Chunks: recorded in 10-second blobs, uploaded progressively to Supabase Storage
// 4. On interview complete: server concatenates chunks → final recording URL
// 5. Storage path: `recordings/{userId}/{interviewId}/chunk-{n}.webm`
// 6. Final path: `recordings/{userId}/{interviewId}/full.webm`

// NEVER:
// ❌ Store full recording in memory before upload (RAM overflow risk)
// ❌ Send recording to Gemini (token cost + privacy)
// ❌ Start interview without explicit user permission for all media

// ALWAYS:
// ✅ Preflight check: camera, microphone, screen share — all before session starts
// ✅ Show live video feed in a corner (PiP style) during interview
// ✅ Show recording indicator (pulsing red dot)
// ✅ Handle MediaRecorder 'error' events — don't silently fail
// ✅ Clean up all streams on component unmount
```

---

## 12. SPEECH & VOICE RULES

```typescript
// Speech-to-Text (STT):
// - Use Web Speech API (SpeechRecognition) — free, no API cost
// - Continuous mode ON during user's answer window
// - interimResults: true for live display, finalResults for submission
// - Language: user's browser language by default, override with 'en-IN', 'en-US'
// - Fallback: if STT unavailable, show error and prevent interview from starting

// Text-to-Speech (TTS) for ARIA:
// - Primary: Gemini TTS API (model: gemini-2.5-flash-preview-tts)
// - Fallback: Web SpeechSynthesis API (browser native)
// - Voice characteristics: stable, professional, encouraging tone
// - ARIA speaks FIRST, then waits for user response
// - Show text simultaneously with speech (accessibility + clarity)
// - Allow user to replay current question

// Voice recorder rules:
// ✅ Show audio waveform visualizer when recording
// ✅ Show silence detection warning after 10s of no speech
// ✅ Auto-submit after 3 consecutive minutes (max answer time)
// ✅ "Done speaking" button as fallback
// ❌ Never accept empty/silence answers — prompt to re-speak
```

---

## 13. COMPONENT RULES

```typescript
// Size limits:
// - Max 250 lines per component file
// - Max 50 lines per function/hook
// - If a component needs > 5 props, use a single typed config object

// Naming:
// - Component files: PascalCase (InterviewRoom.tsx)
// - Hook files: camelCase with 'use' prefix (useVoiceRecorder.ts)
// - Utility files: camelCase (resumeParser.ts)
// - Type files: camelCase (interview.ts)
// - Constants files: camelCase (prompts.ts)

// Props pattern:
interface InterviewRoomProps {
  interviewId: string;
  config: InterviewConfig;
  onComplete: (result: InterviewResult) => void;
}
// ✅ Explicit return type on all components
export function InterviewRoom({ interviewId, config, onComplete }: InterviewRoomProps): JSX.Element

// ✅ Use React.lazy + Suspense for heavy components
const InterviewRoom = dynamic(() => import('@/components/interview/InterviewRoom'), {
  ssr: false, // Media APIs are browser-only
  loading: () => <InterviewRoomSkeleton />,
});
```

---

## 14. PERFORMANCE RULES

```
Target metrics (Lighthouse):
- LCP < 2.5s
- FID / INP < 100ms
- CLS < 0.1
- Performance score > 90 (landing page)
- Performance score > 80 (dashboard)

Rules:
✅ Use next/dynamic for InterviewRoom, Charts, PDF viewer
✅ Use next/image with priority={true} for above-fold images
✅ Use React.memo on pure list items (InterviewHistoryRow, etc.)
✅ Use useMemo for expensive chart data transformations
✅ Use useCallback for functions passed as props
✅ Paginate interview history (page size: 10)
✅ Use Supabase realtime only for live interview transcript
✅ Debounce search inputs (300ms)
✅ Virtualize long lists (TanStack Virtual) if > 50 items
✅ Use ISR (revalidate: 3600) for landing page
✅ Use streaming SSR for dashboard
❌ Never load Recharts in the initial JS bundle
❌ Never load PDF.js unless user is in resume section
```

---

## 15. SECURITY RULES

```
✅ All auth checks via Supabase middleware (middleware.ts)
✅ Gemini API key encrypted with AES-256-GCM before DB storage
✅ Encryption key stored in ARIA_ENCRYPTION_KEY env var (never hardcoded)
✅ All API routes verify session server-side before any operation
✅ Rate limiting on all AI API routes (10 req/min per user)
✅ File upload validation: PDF only, max 5MB, magic bytes check
✅ Resume stored in private Supabase bucket (no public URL)
✅ Recordings stored in private Supabase bucket
✅ CSP headers set in next.config.js
✅ All user inputs sanitized before sending to Gemini
✅ CORS configured to allow only the app domain
✅ Supabase service role key only used in server-side code
❌ Never expose SUPABASE_SERVICE_ROLE_KEY to client
❌ Never log user answers or personal data to console
❌ Never include resume text in error messages/logs
```

---

## 16. ACCESSIBILITY RULES

```
✅ All interactive elements keyboard-navigable
✅ Focus management: modal open → trap focus inside → modal close → return focus
✅ ARIA live regions for real-time transcript updates
✅ Role="status" on score displays, role="alert" on warnings
✅ Color contrast ratio ≥ 4.5:1 for normal text, 3:1 for large text
✅ Don't rely on color alone to convey information
✅ All form fields have visible labels (not placeholder-only)
✅ All images have descriptive alt text
✅ Loading states announced to screen readers (aria-busy)
✅ Anti-cheat warnings are announced via aria-live="assertive"
✅ Video feed has aria-label="Your webcam feed"
✅ Question text shown in text even when ARIA speaks it (deaf users)
✅ Allow font size scaling (don't use fixed px heights that clip text)
✅ Keyboard shortcut for "Done Speaking" (Space bar to finish answer)
```

---

## 17. SEO RULES (Landing page only — app is auth-gated)

```typescript
// app/page.tsx (landing) — use full metadata
export const metadata: Metadata = {
  title: 'ARIA — AI Interview Coach | Practice Interviews with AI',
  description: 'ARIA is your AI-powered interview coach. Upload your resume, practice with realistic AI interviews, get scored feedback, and land your dream job.',
  keywords: ['AI interview practice', 'resume ATS checker', 'mock interview', 'interview coach AI'],
  openGraph: {
    title: 'ARIA — Practice Job Interviews with AI',
    description: '...',
    images: [{ url: '/og-image.png', width: 1200, height: 630 }],
  },
  twitter: { card: 'summary_large_image', ... },
  robots: { index: true, follow: true },
};

// ✅ Structured data (JSON-LD) on landing page
// ✅ sitemap.ts for landing page routes
// ✅ robots.ts — disallow /dashboard, /interview, /api
// ✅ All landing page images have descriptive alt text
// ✅ Semantic HTML: <main>, <header>, <footer>, <section>, <article>, <nav>
// ✅ H1 present and unique on every page
// ✅ Landing page fully SSR (no client-only rendering)
```

---

## 18. TESTING STANDARDS

```typescript
// Unit tests (Vitest) — co-located
// src/lib/ai/ats-calculator.test.ts

describe('atsCalculator', () => {
  // ✅ Happy path
  it('returns score 85+ for a well-formatted resume with relevant keywords', () => {});
  // ✅ Edge cases
  it('returns score 0 for empty resume content', () => {});
  it('handles resume with no work experience gracefully', () => {});
  it('handles resume with only a photo and name', () => {});
  // ✅ Boundary conditions
  it('caps score at 100 regardless of keyword count', () => {});
  // ✅ Negative cases
  it('throws ValidationError when resume content is not a string', () => {});
  // ✅ Real data fixtures in src/__fixtures__/resumes/
});

// Integration tests (Vitest + MSW) — for API routes
// src/app/api/ai/ats-check/route.test.ts

// E2E tests (Playwright)
// tests/e2e/
//   auth.spec.ts          — signup, login, logout
//   onboarding.spec.ts    — full onboarding flow
//   resume.spec.ts        — upload, parse, ATS check
//   interview.spec.ts     — create, run, complete (mocked Gemini)
//   anti-cheat.spec.ts    — tab switch, fullscreen exit

// Coverage thresholds (vitest.config.ts):
// lines: 80, functions: 80, branches: 75, statements: 80
```

---

## 19. DOCUMENTATION STANDARDS

```typescript
/**
 * Calculates ATS (Applicant Tracking System) compatibility score for a parsed resume.
 *
 * @param resumeContent - Structured resume data from the parser
 * @param targetRole - The job role the candidate is targeting
 * @param userProfile - Candidate profile for contextual scoring
 * @returns ATSResult with score (0-100), breakdown, and suggestions
 * @throws {ValidationError} When resumeContent is missing required sections
 *
 * @example
 * const result = await calculateATSScore(parsedResume, 'Frontend Engineer', profile);
 * console.log(result.score); // 78
 * console.log(result.suggestions); // [{ type: 'add', section: 'skills', text: 'Add TypeScript' }]
 */
export async function calculateATSScore(
  resumeContent: ParsedResume,
  targetRole: string,
  userProfile: UserProfile,
): Promise<ATSResult> { ... }
```

---

## 20. ENVIRONMENT VARIABLES

```bash
# .env.local (never commit this)
# .env.example (commit this — shows all keys without values)

# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=          # SERVER ONLY — never NEXT_PUBLIC_

# Encryption (for Gemini API keys stored in DB)
ARIA_ENCRYPTION_KEY=                # 32-byte hex string, AES-256

# App
NEXT_PUBLIC_APP_URL=
NEXT_PUBLIC_APP_NAME=ARIA

# Analytics (optional)
NEXT_PUBLIC_POSTHOG_KEY=
NEXT_PUBLIC_POSTHOG_HOST=
```

---

## 21. GIT CONVENTIONS

```
Branch naming:
  feat/resume-ats-score
  fix/anti-cheat-fullscreen-bug
  refactor/gemini-client
  chore/update-supabase-types

Commit format (Conventional Commits):
  feat(interview): add voice silence detection
  fix(ats): cap score at 100 when keyword count overflows
  refactor(gemini): extract token counting to separate utility
  chore(deps): upgrade @google/generative-ai to 0.21.0
  test(ats): add edge cases for empty resume sections
  docs(readme): add local development setup guide
```

---

## 22. QUICK REFERENCE CHECKLIST (before every PR / feature complete)

```
□ npx tsc --noEmit — zero errors
□ pnpm lint — zero errors  
□ pnpm test — all passing, coverage maintained
□ No console.log in production code
□ All new functions have JSDoc
□ All new API routes have Zod validation
□ All new DB tables have RLS policies
□ Loading + error + empty states for all async ops
□ Accessibility: keyboard nav, aria labels checked
□ No duplicate functions (grepped codebase)
□ Token budget respected for new Gemini calls
□ Sensitive data encrypted before DB storage
□ Supabase types regenerated after migrations
□ .env.example updated if new env vars added
```

---

*Last updated: Project init | Version: 1.0.0*
*Maintained by: ARIA Platform team*
