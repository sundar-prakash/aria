-- ==============================================
-- ARIA Platform — Initial Schema Migration
-- Version: 20260607000001
-- ==============================================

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

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Auto-create profile row on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', ''));
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Auto-update updated_at on profile changes
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();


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
  parsed_content  JSONB,              -- Structured JSON

  -- ATS Analysis
  ats_score       SMALLINT,           -- 0-100
  ats_breakdown   JSONB,
  ats_suggestions JSONB,

  -- Status
  is_active       BOOLEAN DEFAULT TRUE,
  parse_status    TEXT DEFAULT 'pending' CHECK (parse_status IN ('pending','processing','done','failed')),

  created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_resumes_user_id ON public.resumes(user_id);
ALTER TABLE public.resumes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own resumes"
  ON public.resumes FOR ALL USING (auth.uid() = user_id);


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
  recording_path    TEXT,
  recording_url     TEXT,

  -- Token usage
  gemini_tokens_used INTEGER DEFAULT 0,

  -- Timing
  started_at        TIMESTAMPTZ,
  completed_at      TIMESTAMPTZ,
  duration_seconds  INTEGER,
  created_at        TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_interviews_user_id ON public.interviews(user_id);
ALTER TABLE public.interviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own interviews"
  ON public.interviews FOR ALL USING (auth.uid() = user_id);


-- ==============================================
-- INTERVIEW QUESTIONS
-- ==============================================
CREATE TABLE public.interview_questions (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  interview_id      UUID NOT NULL REFERENCES public.interviews(id) ON DELETE CASCADE,
  user_id           UUID NOT NULL REFERENCES public.profiles(id),

  question_number   SMALLINT NOT NULL,
  question_text     TEXT NOT NULL,
  question_type     TEXT CHECK (question_type IN ('technical','behavioral','situational','cultural','system_design')),

  answer_text       TEXT,
  answer_audio_path TEXT,

  score             SMALLINT CHECK (score BETWEEN 0 AND 10),
  score_breakdown   JSONB,
  ai_feedback       TEXT,

  time_taken_seconds INTEGER,
  created_at        TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_interview_questions_interview_id ON public.interview_questions(interview_id);
ALTER TABLE public.interview_questions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own questions"
  ON public.interview_questions FOR ALL USING (auth.uid() = user_id);


-- ==============================================
-- INTERVIEW FEEDBACK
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
  strengths         JSONB,
  weaknesses        JSONB,
  areas_to_focus    JSONB,
  recommendations   JSONB,

  -- Narrative
  summary           TEXT,

  -- Hiring signal
  hire_recommendation TEXT CHECK (hire_recommendation IN ('strong_yes','yes','maybe','no','strong_no')),

  created_at        TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.interview_feedback ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own feedback"
  ON public.interview_feedback FOR ALL USING (auth.uid() = user_id);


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

CREATE INDEX idx_anti_cheat_events_interview_id ON public.anti_cheat_events(interview_id);
ALTER TABLE public.anti_cheat_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own cheat events"
  ON public.anti_cheat_events FOR ALL USING (auth.uid() = user_id);


-- ==============================================
-- ANALYTICS VIEW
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


-- ==============================================
-- STORAGE BUCKETS (run via Supabase dashboard or CLI)
-- ==============================================
-- INSERT INTO storage.buckets (id, name, public) VALUES ('resumes', 'resumes', FALSE);
-- INSERT INTO storage.buckets (id, name, public) VALUES ('recordings', 'recordings', FALSE);
