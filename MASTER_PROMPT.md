# ARIA — AI Resume & Interview Assistant
## Master Product Specification & Architecture Document

> **Version:** 1.0.0  
> **Stack:** Next.js 14 · Supabase · Gemini BYOK · TypeScript  
> **AI Persona:** ARIA (Adaptive Resume & Interview AI)

---

## PART 1: PRODUCT OVERVIEW

### 1.1 What is ARIA?

ARIA is a web-based AI interview coaching platform where candidates:
1. Create a profile (onboarding with career details)
2. Upload their resume (parsed + ATS scored with suggestions)
3. Practice realistic voice-based interviews with an AI named ARIA
4. Receive honest, detailed post-interview feedback
5. Track progress with analytics over time

### 1.2 Key Differentiators
- **Voice-only answers** (candidates must speak — no typing during interview)
- **Gemini BYOK** (users bring their own Gemini API key — they control costs)
- **Anti-cheat system** (fullscreen enforcement, tab detection, face detection planned)
- **Screen + webcam recording** (stored in Supabase for self-review)
- **Profile-aware ATS** (ATS analysis considers the user's career stage, target role, and college status)

---

## PART 2: USER FLOWS

### 2.1 New User Flow

```
Landing Page
    │
    ▼
Sign Up (email/password or Google OAuth via Supabase)
    │
    ▼
Email verification (Supabase magic link)
    │
    ▼
Onboarding Step 1: Personal Details
  - Full name
  - Age (16-60)
  - Gender (male / female / non-binary / prefer not to say)
  - Phone (optional)
  - LinkedIn URL (optional)
  - GitHub URL (optional)
    │
    ▼
Onboarding Step 2: Career Details
  - What job/role are you targeting? (text + suggestions)
  - Current status: Studying / Graduated / Working / Career Switch
  - If studying: College name, Year (1st / 2nd / 3rd / 4th), Expected graduation year
  - If graduated: College name, Graduation year, Years of experience
  - If working: Current role, Company, Years of experience
  - Preferred interview language: English (Indian accent / US / UK)
  - Skills (multi-select + custom add)
    │
    ▼
Onboarding Step 3: Gemini API Key
  - Instructions to get API key from Google AI Studio
  - Input field for API key
  - Key is encrypted (AES-256) before storing
  - Validate key by making a test API call (small prompt)
    │
    ▼
Resume Upload
  - Upload PDF (max 5MB)
  - Auto-parse using Gemini + pdf-parse
  - ATS analysis runs automatically
  - Show: score ring, section breakdown, suggestions
  - Can re-upload anytime from Resume page
    │
    ▼
Dashboard (home)
```

### 2.2 Returning User Flow

```
Login → Dashboard
  ├── Start new interview
  ├── View interview history
  ├── View analytics
  ├── Manage resume
  └── Update settings
```

### 2.3 Interview Flow

```
Dashboard: "Start Interview"
    │
    ▼
Interview Config
  - Choose role: use resume role OR specify custom role
  - Choose type: Technical / HR / Behavioral / Mixed / System Design
  - Difficulty: Fresher / Junior / Mid / Senior (auto-set from profile, overridable)
  - Duration: 5 / 10 / 15 questions
    │
    ▼
Pre-interview Preflight Check
  - Camera test (can see yourself ✅)
  - Microphone test (audio level meter ✅)
  - Screen share permission (✅)
  - Browser fullscreen confirmed (✅)
  - All checks pass → "Start Interview" button activates
    │
    ▼
Interview Room (full screen, locked)
  ┌─────────────────────────────────────────────────┐
  │ [ARIA AVATAR / WAVEFORM]  [YOUR WEBCAM - PiP]  │
  │                                                 │
  │ Q3 of 10                    ● REC   [ARIA Logo] │
  │                                                 │
  │ "Tell me about a time you optimized a          │
  │  slow database query in production."            │
  │                                                 │
  │ [Live transcript of YOUR speech here...]        │
  │                                                 │
  │ [🎤 Recording your answer...] [■ Done Speaking] │
  └─────────────────────────────────────────────────┘
    │
    ▼
For each question:
  1. ARIA reads question aloud (TTS) + shows text
  2. User speaks their answer (STT → live transcript)
  3. User clicks "Done Speaking" or silence detected (3s after speech ends)
  4. Answer sent to Gemini for scoring
  5. ARIA acknowledges briefly ("Got it, let's move on")
  6. Next question
    │
    ▼
Interview Complete
  - "Processing your feedback..." (spinner)
  - Gemini analyzes full conversation
    │
    ▼
Feedback Report
  - Overall score (0-100)
  - Per-question scores
  - Strengths, weaknesses, recommendations
  - Full transcript download
  - Watch recording button
  - "Start another interview" / "Back to dashboard"
```

---

## PART 3: DATABASE SCHEMA

### Complete Supabase Schema

```sql
-- ==============================================
-- PROFILES (extends auth.users)
-- ==============================================
CREATE TABLE public.profiles (
  id                UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name         TEXT NOT NULL,
  age               SMALLINT CHECK (age BETWEEN 16 AND 99),
  gender            TEXT CHECK (gender IN ('male','female','non_binary','prefer_not_to_say')),
  phone             TEXT,
  linkedin_url      TEXT,
  github_url        TEXT,
  
  -- Career info
  target_role       TEXT,
  career_status     TEXT CHECK (career_status IN ('studying','graduated','working','career_switch')),
  experience_level  TEXT CHECK (experience_level IN ('intern','fresher','junior','mid','senior')),
  college_name      TEXT,
  college_year      TEXT CHECK (college_year IN ('1st','2nd','3rd','4th','NA')),
  graduation_year   SMALLINT,
  current_company   TEXT,
  years_experience  SMALLINT DEFAULT 0,
  skills            TEXT[] DEFAULT '{}',
  
  -- App settings
  preferred_language TEXT DEFAULT 'en-IN',
  gemini_api_key    TEXT,             -- AES-256-GCM encrypted
  onboarding_step   SMALLINT DEFAULT 0, -- 0=not started, 3=complete
  is_onboarded      BOOLEAN DEFAULT FALSE,
  
  -- Timestamps
  created_at        TIMESTAMPTZ DEFAULT NOW(),
  updated_at        TIMESTAMPTZ DEFAULT NOW()
);

-- RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', ''));
  RETURN NEW;
END;
$$;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();


-- ==============================================
-- RESUMES
-- ==============================================
CREATE TABLE public.resumes (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  
  -- Storage
  file_name       TEXT NOT NULL,
  file_size       INTEGER,
  storage_path    TEXT NOT NULL,       -- Supabase Storage path
  
  -- Parsed content (from Gemini + pdf-parse)
  raw_text        TEXT,               -- Full extracted text
  parsed_content  JSONB,              -- Structured: {name, email, phone, summary, education[], experience[], skills[], projects[], certifications[]}
  
  -- ATS Analysis
  ats_score       SMALLINT,           -- 0-100
  ats_breakdown   JSONB,              -- {sections: {contact:20, summary:10, ...}, keywords: {matched:[], missing:[]}, formatting:15}
  ats_suggestions JSONB,              -- [{type:'add'|'remove'|'improve', section:'skills', message:'Add TypeScript to skills'}]
  
  -- Status
  is_active       BOOLEAN DEFAULT TRUE,
  parse_status    TEXT DEFAULT 'pending' CHECK (parse_status IN ('pending','processing','done','failed')),
  
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.resumes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own resumes" ON public.resumes FOR ALL USING (auth.uid() = user_id);

-- Supabase Storage bucket
-- Bucket: 'resumes' (private)
-- Path: {user_id}/{resume_id}.pdf


-- ==============================================
-- INTERVIEWS
-- ==============================================
CREATE TABLE public.interviews (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  resume_id         UUID REFERENCES public.resumes(id),
  
  -- Config
  target_role       TEXT NOT NULL,
  interview_type    TEXT NOT NULL CHECK (interview_type IN ('technical','hr','behavioral','mixed','system_design')),
  difficulty        TEXT NOT NULL CHECK (difficulty IN ('intern','fresher','junior','mid','senior')),
  total_questions   SMALLINT NOT NULL DEFAULT 10,
  
  -- Progress
  status            TEXT DEFAULT 'pending' CHECK (status IN ('pending','preflight','in_progress','completed','abandoned')),
  completed_questions SMALLINT DEFAULT 0,
  current_question  SMALLINT DEFAULT 0,
  
  -- Recording
  recording_path    TEXT,             -- Supabase Storage path
  recording_url     TEXT,             -- Signed URL (generated on demand)
  
  -- Token usage
  gemini_tokens_used INTEGER DEFAULT 0,
  
  -- Timing
  started_at        TIMESTAMPTZ,
  completed_at      TIMESTAMPTZ,
  duration_seconds  INTEGER,
  created_at        TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.interviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own interviews" ON public.interviews FOR ALL USING (auth.uid() = user_id);

-- Storage bucket: 'recordings' (private)
-- Path: {user_id}/{interview_id}/chunk-{n}.webm + full.webm


-- ==============================================
-- INTERVIEW QUESTIONS
-- ==============================================
CREATE TABLE public.interview_questions (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  interview_id      UUID NOT NULL REFERENCES public.interviews(id) ON DELETE CASCADE,
  user_id           UUID NOT NULL REFERENCES public.profiles(id), -- denormalized for RLS
  
  -- Question
  question_number   SMALLINT NOT NULL,
  question_text     TEXT NOT NULL,
  question_type     TEXT CHECK (question_type IN ('technical','behavioral','situational','cultural','system_design')),
  
  -- Answer
  answer_text       TEXT,             -- STT transcript of user's spoken answer
  answer_audio_path TEXT,             -- Optional: per-answer audio clip in storage
  
  -- Scoring
  score             SMALLINT CHECK (score BETWEEN 0 AND 10),
  score_breakdown   JSONB,            -- {technical:8, clarity:7, confidence:6, relevance:9}
  ai_feedback       TEXT,             -- Brief per-question feedback from Gemini
  
  -- Timing
  time_taken_seconds INTEGER,
  created_at        TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.interview_questions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own questions" ON public.interview_questions FOR ALL USING (auth.uid() = user_id);


-- ==============================================
-- INTERVIEW FEEDBACK (post-interview analysis)
-- ==============================================
CREATE TABLE public.interview_feedback (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  interview_id      UUID UNIQUE NOT NULL REFERENCES public.interviews(id) ON DELETE CASCADE,
  user_id           UUID NOT NULL REFERENCES public.profiles(id),
  
  -- Scores (0-100)
  overall_score     SMALLINT,
  technical_score   SMALLINT,
  communication_score SMALLINT,
  confidence_score  SMALLINT,
  problem_solving_score SMALLINT,
  
  -- Qualitative
  strengths         JSONB,            -- ['Clear communication', 'Good use of examples']
  weaknesses        JSONB,            -- ['Lacked depth in system design', 'Too brief on trade-offs']
  areas_to_focus    JSONB,            -- [{area:'DSA', resources:['LeetCode','NeetCode']}]
  recommendations   JSONB,            -- ['Practice STAR method', 'Read about distributed systems']
  
  -- Narrative
  summary           TEXT,             -- ARIA's honest 2-3 paragraph assessment
  
  -- Hiring signal
  hire_recommendation TEXT CHECK (hire_recommendation IN ('strong_yes','yes','maybe','no','strong_no')),
  
  created_at        TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.interview_feedback ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own feedback" ON public.interview_feedback FOR ALL USING (auth.uid() = user_id);


-- ==============================================
-- ANTI-CHEAT EVENTS
-- ==============================================
CREATE TABLE public.anti_cheat_events (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  interview_id  UUID NOT NULL REFERENCES public.interviews(id) ON DELETE CASCADE,
  user_id       UUID NOT NULL REFERENCES public.profiles(id),
  event_type    TEXT NOT NULL CHECK (event_type IN (
    'tab_switch','fullscreen_exit','copy_paste',
    'screenshot','dual_display','face_not_detected','multiple_faces'
  )),
  severity      TEXT DEFAULT 'warning' CHECK (severity IN ('warning','critical')),
  question_number SMALLINT,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.anti_cheat_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own cheat events" ON public.anti_cheat_events FOR ALL USING (auth.uid() = user_id);


-- ==============================================
-- ANALYTICS VIEW (pre-computed for dashboard)
-- ==============================================
CREATE OR REPLACE VIEW public.user_analytics AS
SELECT
  i.user_id,
  COUNT(i.id) AS total_interviews,
  COUNT(i.id) FILTER (WHERE i.status = 'completed') AS completed_interviews,
  ROUND(AVG(f.overall_score)) AS avg_overall_score,
  ROUND(AVG(f.technical_score)) AS avg_technical_score,
  ROUND(AVG(f.communication_score)) AS avg_communication_score,
  ROUND(AVG(f.confidence_score)) AS avg_confidence_score,
  SUM(i.gemini_tokens_used) AS total_tokens_used,
  MAX(i.completed_at) AS last_interview_at
FROM public.interviews i
LEFT JOIN public.interview_feedback f ON f.interview_id = i.id
GROUP BY i.user_id;
```

---

## PART 4: API ROUTES SPECIFICATION

### 4.1 Resume Routes

```
POST   /api/resumes/upload
  Body: FormData { file: File }
  Response: { resumeId, storageUrl, parseStatus }
  Action: Upload to Supabase Storage, create DB record, enqueue parse job

GET    /api/resumes/[id]/status
  Response: { parseStatus, atsScore, atsSuggestions }

POST   /api/ai/parse-resume
  Body: { resumeId, storageUrl }
  Auth: server-side session required
  Model: gemini-1.5-flash
  Action: Extract structured content from PDF text
  Response: { parsedContent, rawText }

POST   /api/ai/ats-check
  Body: { resumeId }
  Auth: server-side session required
  Model: gemini-1.5-flash
  Action: Score and analyze resume against ATS criteria + user profile
  Response: { score, breakdown, suggestions }
  Cache: Store result in resumes.ats_score (never re-run for same resume)
```

### 4.2 Interview Routes

```
POST   /api/interviews
  Body: { targetRole, interviewType, difficulty, totalQuestions, resumeId? }
  Response: { interviewId }
  Action: Create interview record, generate all N questions upfront using Gemini PRO

GET    /api/interviews/[id]
  Response: { interview, questions, feedback? }

PATCH  /api/interviews/[id]
  Body: { status, completedAt, durationSeconds, recordingPath }

POST   /api/ai/generate-questions
  Body: { targetRole, difficulty, interviewType, resumeContent?, userProfile }
  Model: gemini-1.5-pro
  Response: { questions: [{id, text, type, followUp?}] }
  Token budget: 1500 output max

POST   /api/ai/analyze-answer
  Body: { interviewId, questionId, questionText, answerText, questionNumber, userProfile }
  Model: gemini-1.5-pro
  Response: { score, breakdown, feedback }
  Token budget: 500 output max

POST   /api/ai/generate-feedback
  Body: { interviewId }
  Model: gemini-1.5-pro (streaming)
  Action: Fetch all Q&A, analyze holistically, generate full report
  Response: Streaming text → stored in interview_feedback
  Token budget: 3000 output max

POST   /api/ai/tts
  Body: { text, voice?: 'aria-professional' }
  Model: gemini-2.5-flash-preview-tts (fallback: browser SpeechSynthesis)
  Response: audio/wav blob
```

### 4.3 Analytics Routes

```
GET    /api/analytics/overview
  Response: { totalInterviews, avgScore, improvement, streak, recentInterviews[] }

GET    /api/analytics/time-series?range=7d|30d|90d
  Response: { dates[], scores[], interviewCounts[] }

GET    /api/analytics/by-category
  Response: { technical, communication, confidence, problemSolving }

GET    /api/analytics/by-role
  Response: { role, count, avgScore }[]
```

---

## PART 5: GEMINI PROMPT SPECIFICATIONS

> All prompts live in `/src/constants/prompts.ts` — never inline in API routes.

### 5.1 Resume Parser Prompt

```typescript
export const RESUME_PARSER_PROMPT = (rawText: string) => `
You are a professional resume parser. Extract structured information from this resume text.

RESUME TEXT:
${rawText.slice(0, 6000)} /* truncated to control tokens */

Return ONLY valid JSON matching this exact schema (no markdown, no explanation):
{
  "contact": { "name": "", "email": "", "phone": "", "location": "", "linkedin": "", "github": "" },
  "summary": "",
  "education": [{ "institution": "", "degree": "", "field": "", "year": "" }],
  "experience": [{ "company": "", "role": "", "duration": "", "description": "" }],
  "skills": { "technical": [], "soft": [], "tools": [], "languages": [] },
  "projects": [{ "name": "", "description": "", "tech": [], "link": "" }],
  "certifications": [{ "name": "", "issuer": "", "year": "" }],
  "achievements": []
}
`.trim();
```

### 5.2 ATS Scorer Prompt

```typescript
export const ATS_SCORER_PROMPT = (resumeJSON: ParsedResume, profile: UserProfile) => `
You are an ATS (Applicant Tracking System) expert and career counselor.
Analyze this resume for a ${profile.experience_level} candidate targeting a "${profile.target_role}" role.
Career status: ${profile.career_status} | College year: ${profile.college_year ?? 'N/A'}

RESUME DATA: ${JSON.stringify(resumeJSON)}

Score each section out of its max, total /100:
- Contact completeness (10pts)
- Summary/objective clarity (10pts)
- Relevant keywords for target role (25pts)
- Experience with impact metrics (20pts)
- Education relevance (10pts)
- Skills alignment (15pts)
- Formatting/ATS-friendliness (10pts)

Return ONLY valid JSON:
{
  "overall_score": 0-100,
  "breakdown": { "contact": 0, "summary": 0, "keywords": 0, "experience": 0, "education": 0, "skills": 0, "formatting": 0 },
  "matched_keywords": [],
  "missing_keywords": [],
  "suggestions": [{ "type": "add|remove|improve|rewrite", "section": "", "message": "" }],
  "verdict": "poor|needs_work|good|excellent",
  "verdict_message": "2 sentence plain-English verdict"
}
`.trim();
```

### 5.3 Question Generator Prompt

```typescript
export const QUESTION_GENERATOR_PROMPT = (config: InterviewConfig, profile: UserProfile, resumeSummary?: string) => `
You are ARIA, an expert AI interview coach. Generate ${config.totalQuestions} unique interview questions.

CANDIDATE PROFILE:
- Role: ${config.targetRole}
- Level: ${config.difficulty}
- Interview type: ${config.interviewType}
${resumeSummary ? `- Resume highlights: ${resumeSummary}` : ''}

Rules:
1. Mix question types based on interview type (${config.interviewType})
2. Start with 1-2 warm-up questions, escalate difficulty gradually
3. Tailor to candidate's experience level (${config.difficulty})
4. Include at least 2 behavioral (STAR method) questions
5. For technical type: include 1 coding/algorithm question described verbally
6. Questions should be realistic — what a hiring manager actually asks
7. No Yes/No questions — all require thoughtful answers

Return ONLY valid JSON array:
[{
  "id": "q1",
  "text": "Full question as ARIA would say it aloud",
  "type": "technical|behavioral|situational|cultural|system_design",
  "difficulty": "easy|medium|hard",
  "what_we_assess": "Brief note on what this question tests (internal, not shown to user)"
}]
`.trim();
```

### 5.4 Answer Analyzer Prompt

```typescript
export const ANSWER_ANALYZER_PROMPT = (question: string, answer: string, context: AnswerContext) => `
You are ARIA, an expert and HONEST interview evaluator. Score this interview answer.

Question: "${question}"
Candidate answer (from speech-to-text): "${answer}"
Role targeted: ${context.targetRole} | Level: ${context.difficulty}

Be honest. If the answer is weak, say so. Don't inflate scores.

Evaluate on:
1. Technical accuracy (if applicable) /10
2. Communication clarity /10  
3. Relevance to question /10
4. Depth & structure (STAR/specifics) /10
5. Confidence & completeness /10

Return ONLY valid JSON:
{
  "score": 0-10,
  "breakdown": { "accuracy": 0, "clarity": 0, "relevance": 0, "depth": 0, "confidence": 0 },
  "what_was_good": "...",
  "what_was_missing": "...",
  "ideal_answer_hint": "In 1-2 sentences, what should a good answer have included",
  "one_line_feedback": "The feedback sentence ARIA will say aloud after this answer"
}
`.trim();
```

### 5.5 Full Feedback Generator Prompt

```typescript
export const FEEDBACK_GENERATOR_PROMPT = (interview: InterviewWithQA, profile: UserProfile) => `
You are ARIA, an expert career coach. Provide a comprehensive, HONEST interview assessment.

CANDIDATE: ${profile.full_name} | Target: ${interview.target_role} | Level: ${interview.difficulty}

INTERVIEW TRANSCRIPT:
${interview.questions.map((q, i) => `Q${i+1}: ${q.question_text}\nA${i+1}: ${q.answer_text || '[No answer]'}\nScore: ${q.score}/10`).join('\n\n')}

Provide a complete, actionable report. Be specific, be honest, be encouraging but not dishonest.

Return ONLY valid JSON:
{
  "overall_score": 0-100,
  "technical_score": 0-100,
  "communication_score": 0-100,
  "confidence_score": 0-100,
  "problem_solving_score": 0-100,
  "hire_recommendation": "strong_yes|yes|maybe|no|strong_no",
  "strengths": ["specific strength 1", "specific strength 2"],
  "weaknesses": ["specific weakness 1", "specific weakness 2"],
  "areas_to_focus": [{"area": "Topic", "why": "...", "resources": ["resource 1"]}],
  "recommendations": ["Actionable next step 1", "Actionable next step 2"],
  "summary": "ARIA's 3-paragraph honest assessment. Para1: Overall impression. Para2: Key strengths. Para3: Critical areas to improve before next interview."
}
`.trim();
```

---

## PART 6: COMPONENT SPECIFICATIONS

### 6.1 InterviewRoom (Core Component)

```
State machine: PREFLIGHT → INTRO → QUESTION → LISTENING → PROCESSING → NEXT_QUESTION → COMPLETE

InterviewRoom
  ├── AntiCheatMonitor (always-on, invisible wrapper)
  │     ├── useAntiCheat hook
  │     └── WarningOverlay (shows on violation)
  ├── Header bar (progress, timer, rec indicator)
  ├── Main content area (switches based on state)
  │     ├── ARIAAvatar (waveform animation, speaks question)
  │     ├── QuestionDisplay (large, readable question text)
  │     └── TranscriptPane (live STT output)
  ├── Bottom controls
  │     ├── VoiceRecorder (mic button + waveform visualizer)
  │     ├── DoneSpeaking button
  │     └── ReplayQuestion button
  └── VideoFeed (PiP, bottom-right, moveable)
```

### 6.2 ATS Score Display

```
ATSScoreRing
  - Circular progress ring, animated
  - Color: red (0-40) / amber (41-70) / green (71-100)
  - Center: score number + "/ 100"
  - Below: verdict badge ("Needs Work" / "Good" / "Excellent")

ATSFeedbackPanel (tabs)
  - Tab: Breakdown (section scores, horizontal bars)
  - Tab: Keywords (matched ✅ / missing ❌ chips)
  - Tab: Suggestions (actionable list, grouped by type)
```

### 6.3 Dashboard Analytics

```
Overview cards (top row):
  - Total interviews | Avg score | Best score | Interviews this week

Charts (second row):
  - Score trend line chart (last 10 interviews)
  - Radar chart: Technical / Communication / Confidence / Problem Solving

Third row:
  - Bar chart: scores by interview type
  - Heatmap: interview frequency by day/week

Bottom:
  - Interview history table (paginated, 10 per page)
  - Columns: Date | Role | Type | Score | Duration | Actions
  - Actions: View Report | Watch Recording | Re-interview
```

---

## PART 7: ANTI-CHEAT SYSTEM (Detailed)

### 7.1 Detections

| Detection | Method | Trigger |
|-----------|--------|---------|
| Tab switch | `document.visibilitychange` | Any tab away |
| Fullscreen exit | `document.fullscreenchange` | Press Escape or F11 |
| Copy attempt | `keydown` Ctrl+C/Cmd+C | During answer window |
| Screenshot | `keydown` PrintScreen | Any time |
| Dual display (heuristic) | `window.screen.availWidth > window.screen.width * 1.9` | On session start |
| Face not detected | `@tensorflow-models/face-detection` | Frame by frame (future) |

### 7.2 Response Protocol

```
Level 1 (1st offense, non-critical):
  → Toast warning: "⚠️ Please stay in fullscreen mode"
  → Log event to anti_cheat_events
  → Interview continues

Level 2 (2nd same-type offense OR critical offense):
  → Full-screen warning overlay (blocks camera + question)
  → "Interview paused. Return to fullscreen to continue."
  → Log event
  → Interview resumes only after fullscreen confirmed

Level 3 (3+ offenses of same type):
  → Warning: "Repeated violations noted. This will appear in your report."
  → Interview does NOT terminate (user may have legitimate reason)
  → All violations shown in final feedback report

Fullscreen enforcement:
  → document.documentElement.requestFullscreen() on interview start
  → On exit: immediately show non-dismissable overlay
  → Re-enter fullscreen required to continue
  → Listening paused (STT stops) while not in fullscreen
```

### 7.3 Anti-Cheat in Feedback Report

```
Violations section in report:
  - "Tab switched 2 times during interview"
  - "Exited fullscreen 1 time (Q4)"
  - Note: ARIA provides this information but does not penalize the score
    (user chose to take the interview, violations are for self-awareness)
```

---

## PART 8: RECORDING SYSTEM

### 8.1 Architecture

```
Recording streams:
  - Stream A: getDisplayMedia() → screen + system audio
  - Stream B: getUserMedia({ video: true, audio: true }) → webcam + mic audio

Recording strategy:
  - Use Stream B audio for the interview (user's voice, clean)
  - Use Stream A for screen recording reference
  - MediaRecorder on Stream A, timeslice: 10000ms (10s chunks)
  - Chunks uploaded to Supabase Storage progressively

Storage structure:
  Supabase bucket: 'recordings' (private, 10GB quota per user)
  Path: /{userId}/{interviewId}/
    chunk-001.webm
    chunk-002.webm
    ...
    full.webm  ← assembled server-side on interview complete

  Recording metadata stored in interviews.recording_path
  Signed URL generated on-demand (1 hour expiry) when user views report
```

### 8.2 Chunk Assembly (Server Action)

```typescript
// On interview complete, server assembles chunks
// Using Supabase Storage API to list + download chunks
// Concatenate with ffmpeg (via Vercel serverless function or background job)
// Upload assembled file back to storage
// Update interviews.recording_path
```

---

## PART 9: ATS SCORING ALGORITHM

### 9.1 Scoring Weights

```typescript
const ATS_WEIGHTS = {
  contact: 10,          // Name, email, phone, LinkedIn
  summary: 10,          // Presence + relevance to target role
  keywords: 25,         // Role-specific keywords matched
  experience: 20,       // Impact metrics, action verbs, relevance
  education: 10,        // Degree relevance, recency
  skills: 15,           // Technical skills matching target role
  formatting: 10,       // No tables in headers, clean structure, single page (fresher)
} as const; // Total: 100
```

### 9.2 ATS Suggestions Schema

```typescript
type ATSSuggestion = {
  type: 'add' | 'remove' | 'improve' | 'rewrite';
  priority: 'high' | 'medium' | 'low';
  section: 'contact' | 'summary' | 'experience' | 'skills' | 'education' | 'projects' | 'formatting';
  message: string;   // Human readable: "Add a LinkedIn URL to contact section"
  example?: string;  // Optional: "e.g. linkedin.com/in/yourname"
};

// Displayed grouped by priority and section in ATSFeedbackPanel
```

---

## PART 10: ONBOARDING QUESTIONS SPEC

### Step 2: Career Details Form

```
1. What type of job are you looking for?
   → Text field with autocomplete: Software Engineer, Data Scientist, Product Manager, etc.

2. What is your current status?
   ○ Currently studying
   ○ Recently graduated  
   ○ Working professional
   ○ Career switch

3. [If studying]
   - College / University name (text)
   - Current year: 1st / 2nd / 3rd / 4th
   - Expected graduation year (dropdown: 2025-2035)
   - Degree: B.Tech / B.Sc / MBA / etc.

4. [If graduated / working]
   - College / University name
   - Graduation year
   - Years of experience (0 / 1 / 2-3 / 3-5 / 5+)
   - [If working] Current company + current role

5. Core skills you already have (multi-select chip input)
   → Suggestions based on target role

6. Preferred interview language accent
   ○ Indian English (en-IN)
   ○ American English (en-US)
   ○ British English (en-GB)
```

---

## PART 11: LANDING PAGE SECTIONS

```
1. Hero
   - Headline: "Practice Job Interviews with AI. Get Hired Faster."
   - Sub: "ARIA analyzes your resume, runs realistic voice interviews, and gives you honest feedback — all powered by your own Gemini API key."
   - CTA: "Get Started Free" → /signup
   - Visual: Animated interview room mockup

2. How It Works (4 steps)
   - Upload Resume → ARIA analyzes ATS + suggests improvements
   - Set Up Your Profile → Career-aware personalization
   - Start Practicing → Voice-based AI interviews, any role
   - Review & Improve → Detailed scores, charts, session recordings

3. Key Features (icon grid)
   - ATS Resume Checker
   - Voice-Only Interviews (no typing)
   - Anti-Cheat Monitoring
   - Session Recording
   - Honest AI Feedback
   - Your Gemini Key = Your Cost Control

4. Demo / Preview
   - Video or interactive GIF of interview session

5. FAQ
   - "What is BYOK?" → You bring your own Google Gemini API key...
   - "Is my resume safe?" → Stored encrypted in private Supabase buckets...
   - "How many interviews can I do?" → As many as your Gemini key allows...

6. Footer
   - Privacy Policy | Terms | Contact | GitHub (if OSS)
```

---

## PART 12: IMPLEMENTATION PHASES

### Phase 1 — Foundation (Week 1-2)
```
□ Next.js project setup with Supabase, shadcn/ui, TanStack Query
□ Auth: signup, login, email verification, Google OAuth, forgot password
□ Supabase schema + migrations (all tables)
□ Middleware auth guards
□ Landing page (basic, SEO-ready)
□ Onboarding flow (3 steps) with Zod validation
□ Profile storage to Supabase
```

### Phase 2 — Resume Intelligence (Week 3)
```
□ Resume upload (PDF only, 5MB max, magic bytes validation)
□ PDF text extraction (pdf-parse)
□ Gemini resume parser (structured JSON extraction)
□ ATS scoring algorithm + Gemini ATS prompt
□ ATS score UI (ring, breakdown, suggestions)
□ Resume management page (upload history, set active)
```

### Phase 3 — Interview Engine (Week 4-5)
```
□ Interview creation flow (role, type, difficulty)
□ Gemini question generation (pre-generate all questions)
□ Preflight check (camera, mic, screen share)
□ Interview room UI (full-screen, locked)
□ ARIA TTS (Gemini TTS + browser fallback)
□ Web Speech API STT (live transcript)
□ Per-answer Gemini scoring
□ Anti-cheat monitor (tab switch, fullscreen)
□ Interview state machine (useInterview hook)
```

### Phase 4 — Recording & Feedback (Week 6)
```
□ MediaRecorder integration (screen + webcam)
□ Progressive chunk upload to Supabase Storage
□ Post-interview feedback generation (Gemini PRO streaming)
□ Feedback report page (scores, strengths, weaknesses, recommendations)
□ Recording playback (signed URL)
□ Transcript viewer (full Q&A with scores)
```

### Phase 5 — Analytics & Polish (Week 7-8)
```
□ Dashboard overview (stats cards, recent interviews)
□ Score trend chart (Recharts)
□ Radar chart (4 dimensions)
□ Interview history table (paginated, filterable)
□ Analytics deep dive page (daily/weekly/by-role)
□ Settings page (profile edit, API key rotation)
□ PWA manifest + offline handling
□ Performance audit (Lighthouse ≥ 90 landing, ≥ 80 dashboard)
□ Accessibility audit (keyboard nav, screen reader)
□ E2E test suite (Playwright)
```

### Phase 6 — Future Features
```
□ Face detection (TensorFlow.js @tensorflow-models/face-detection)
□ Multiple faces detection = anti-cheat critical event
□ Resume version comparison
□ Interview question bank browser
□ Share interview results (public link)
□ Team plan (recruiters view candidate results)
□ Stripe billing for SaaS tier (in addition to BYOK)
```

---

## PART 13: PERFORMANCE TARGETS

```
Landing page:
  LCP < 2.5s | CLS < 0.1 | INP < 100ms | Lighthouse ≥ 90

Dashboard:
  Initial load < 3s | Lighthouse ≥ 80
  Charts load lazily (only when in viewport)
  Interview history: paginated (10 rows, instant navigation)

Interview room:
  Question audio starts playing < 500ms after question shown
  STT transcript lag < 200ms (Web Speech API)
  Answer submission → score response < 3s (Gemini flash or streaming)

Supabase:
  All queries < 100ms (use indexes)
  Index on: interviews.user_id, interview_questions.interview_id, anti_cheat_events.interview_id
```

---

## PART 14: ENVIRONMENT VARIABLES FULL LIST

```bash
# .env.example (commit this)

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...                  # SERVER ONLY

# Encryption (for user's Gemini API keys stored in DB)
ARIA_ENCRYPTION_KEY=                               # 32-char hex: openssl rand -hex 32

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_APP_NAME=ARIA

# Gemini (only for server validation of user keys — not used for interviews)
# (Interview requests use the user's own key, decrypted on server)

# Optional: Analytics
NEXT_PUBLIC_POSTHOG_KEY=phc_...
NEXT_PUBLIC_POSTHOG_HOST=https://app.posthog.com

# Optional: Error monitoring
SENTRY_DSN=https://...
NEXT_PUBLIC_SENTRY_DSN=https://...
```

---

## PART 15: ARIA PERSONA GUIDELINES

```
Name: ARIA (Adaptive Resume & Interview AI)
Voice: Professional, warm, encouraging — NOT robotic
Accent: Matches user preference (en-IN / en-US / en-GB)

ARIA speaks like a senior interviewer who wants you to succeed:
✅ "Great, let's dive in. Here's your first question."
✅ "Understood. Moving on to the next question."
✅ "That's an interesting perspective. Let's see how you approach this next one."
❌ "I am processing your answer. Please wait." (robotic)
❌ "Your answer has been recorded." (robotic)
❌ Excessive compliments after every answer (dishonest)

Feedback style:
✅ Honest about weaknesses: "You gave a solid example, but you didn't mention the actual impact or metrics."
✅ Specific on improvements: "Practice using the STAR format — Situation, Task, Action, Result."
✅ Encouraging but not false: "You showed good communication skills. The technical depth needs work before your next interview."
```

---

*ARIA Master Specification v1.0.0*  
*Architecture: Shivam | AI Design: ARIA Team*  
*Ready for implementation. Start with Phase 1.*
